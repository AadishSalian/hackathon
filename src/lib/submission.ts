import { z } from 'zod';
import { checkRateLimit } from './ratelimit';
import { createSessionToken, type LeaderSession } from './session';
import { getSupabaseAdmin } from './supabase';
import { ConfigError } from './turnstile';

export const MAX_PPT_BYTES = 25 * 1024 * 1024;
export const SUBMISSIONS_BUCKET = 'submissions';

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Enter a valid leader email')
    .max(160)
    .transform((v) => v.toLowerCase()),
  teamCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^VH26-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/, 'Enter a valid team code (e.g. VH26-XXXXXX)'),
});

export const projectTitleSchema = z
  .string()
  .trim()
  .min(2, 'Project title must be at least 2 characters')
  .max(120, 'Project title must be 120 characters or fewer');

type DeckSpec = { ext: 'pdf' | 'ppt' | 'pptx'; mimeType: string; magic: number[] };

const DECK_SPECS: DeckSpec[] = [
  { ext: 'pdf', mimeType: 'application/pdf', magic: [0x25, 0x50, 0x44, 0x46, 0x2d] },
  {
    ext: 'pptx',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    magic: [0x50, 0x4b, 0x03, 0x04],
  },
  {
    ext: 'ppt',
    mimeType: 'application/vnd.ms-powerpoint',
    magic: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1],
  },
];

export function detectDeckFile(
  fileName: string,
  bytes: Uint8Array,
): { ext: DeckSpec['ext']; mimeType: string } | null {
  if (bytes.byteLength <= 0 || bytes.byteLength > MAX_PPT_BYTES) return null;
  const ext = fileName.split('.').pop()?.toLowerCase();
  const spec = DECK_SPECS.find((s) => s.ext === ext);
  if (!spec || bytes.byteLength < spec.magic.length) return null;

  for (let i = 0; i < spec.magic.length; i++) {
    if (bytes[i] !== spec.magic[i]) return null;
  }
  return { ext: spec.ext, mimeType: spec.mimeType };
}

export interface SubmissionDeps {
  checkLimit?: typeof checkRateLimit;
  getSupabase?: typeof getSupabaseAdmin;
  createToken?: typeof createSessionToken;
}

export async function loadTeamPortalData(
  teamId: string,
  getSupabase: typeof getSupabaseAdmin = getSupabaseAdmin,
) {
  const supabase = getSupabase();

  const [{ data: team, error: teamErr }, { data: members, error: memErr }, { data: submission, error: subErr }] =
    await Promise.all([
      supabase
        .from('teams')
        .select('id, registration_id, team_name, track_id, created_at')
        .eq('id', teamId)
        .maybeSingle(),
      supabase
        .from('team_members')
        .select('role, full_name, email, phone, college_name, ieee_member_id')
        .eq('team_id', teamId)
        .order('role', { ascending: true }),
      supabase
        .from('submissions')
        .select('registration_id, project_title, file_name, file_size, mime_type, storage_path, uploaded_at, updated_at')
        .eq('team_id', teamId)
        .maybeSingle(),
    ]);

  if (teamErr || memErr || subErr || !team) {
    return null;
  }

  return { team, members: members ?? [], submission: submission ?? null };
}

export async function processLeaderLogin(
  rawBody: unknown,
  ip: string,
  deps: SubmissionDeps = {},
) {
  const checkLimit = deps.checkLimit ?? checkRateLimit;
  const getSupabase = deps.getSupabase ?? getSupabaseAdmin;
  const createToken = deps.createToken ?? createSessionToken;

  try {
    const rate = await checkLimit('vh26:login', ip, 10);
    if (!rate.success) {
      const retryAfter = Math.max(1, Math.ceil((rate.reset - Date.now()) / 1000));
      return {
        status: 429,
        headers: { 'Retry-After': String(retryAfter) },
        body: { error: 'Too many login attempts. Please wait a few minutes.' },
      };
    }

    const parsed = loginSchema.safeParse(rawBody);
    if (!parsed.success) {
      return {
        status: 400,
        body: { error: parsed.error.issues[0]?.message ?? 'Invalid login details' },
      };
    }

    const { email, teamCode } = parsed.data;
    const supabase = getSupabase();

    const { data: team, error: teamErr } = await supabase
      .from('teams')
      .select('id, registration_id')
      .eq('registration_id', teamCode)
      .maybeSingle();

    if (teamErr) {
      return { status: 500, body: { error: 'Failed to look up team.' } };
    }
    if (!team) {
      return { status: 401, body: { error: 'Invalid team leader email or team code.' } };
    }

    const { data: leader, error: leaderErr } = await supabase
      .from('team_members')
      .select('id')
      .eq('team_id', team.id)
      .eq('role', 'leader')
      .eq('email', email)
      .maybeSingle();

    if (leaderErr) {
      return { status: 500, body: { error: 'Failed to verify team leader.' } };
    }
    if (!leader) {
      return { status: 401, body: { error: 'Invalid team leader email or team code.' } };
    }

    const portal = await loadTeamPortalData(team.id, getSupabase);
    if (!portal) {
      return { status: 500, body: { error: 'Failed to load team details.' } };
    }

    const sessionToken = createToken({
      teamId: team.id,
      registrationId: team.registration_id,
      leaderEmail: email,
    });

    return { status: 200, sessionToken, body: portal };
  } catch (err) {
    if (err instanceof ConfigError) {
      return { status: 503, body: { error: err.message } };
    }
    console.error('Leader login error:', err);
    return { status: 500, body: { error: 'Internal server error.' } };
  }
}

export async function processSubmission(
  session: LeaderSession,
  input: { projectTitle: string; fileName: string; bytes: Uint8Array },
  ip: string,
  deps: SubmissionDeps = {},
) {
  const checkLimit = deps.checkLimit ?? checkRateLimit;
  const getSupabase = deps.getSupabase ?? getSupabaseAdmin;

  try {
    const rate = await checkLimit('vh26:submit', ip, 10);
    if (!rate.success) {
      const retryAfter = Math.max(1, Math.ceil((rate.reset - Date.now()) / 1000));
      return {
        status: 429,
        headers: { 'Retry-After': String(retryAfter) },
        body: { error: 'Too many upload attempts. Please try again later.' },
      };
    }

    const titleRes = projectTitleSchema.safeParse(input.projectTitle);
    if (!titleRes.success) {
      return {
        status: 400,
        body: { error: titleRes.error.issues[0]?.message ?? 'Invalid project title' },
      };
    }

    if (input.bytes.byteLength > MAX_PPT_BYTES) {
      return { status: 400, body: { error: 'File exceeds the 25 MB size limit.' } };
    }

    const detected = detectDeckFile(input.fileName, input.bytes);
    if (!detected) {
      return {
        status: 400,
        body: { error: 'Upload a valid .ppt, .pptx, or .pdf file (max 25 MB).' },
      };
    }

    const supabase = getSupabase();

    // Verify registration is complete (team exists + all 3 members stored) before accepting PPT
    const [{ data: team, error: teamErr }, { count: memberCount, error: countErr }] =
      await Promise.all([
        supabase
          .from('teams')
          .select('id, registration_id')
          .eq('id', session.teamId)
          .maybeSingle(),
        supabase
          .from('team_members')
          .select('id', { count: 'exact', head: true })
          .eq('team_id', session.teamId),
      ]);

    if (teamErr || countErr) {
      return { status: 500, body: { error: 'Failed to verify team registration status.' } };
    }
    if (!team || team.registration_id !== session.registrationId || (memberCount ?? 0) !== 3) {
      return {
        status: 403,
        body: { error: 'Complete 3-member team registration before uploading a PPT.' },
      };
    }

    const { data: existing } = await supabase
      .from('submissions')
      .select('storage_path')
      .eq('team_id', team.id)
      .maybeSingle();

    const storagePath = `${team.registration_id}/deck.${detected.ext}`;
    const { error: uploadErr } = await supabase.storage
      .from(SUBMISSIONS_BUCKET)
      .upload(storagePath, input.bytes, {
        contentType: detected.mimeType,
        upsert: true,
      });

    if (uploadErr) {
      console.error('Supabase storage upload error:', uploadErr);
      return { status: 500, body: { error: 'Failed to store presentation file.' } };
    }

    const nowIso = new Date().toISOString();
    const cleanFileName = input.fileName.replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 120);
    const { data: saved, error: dbErr } = await supabase
      .from('submissions')
      .upsert(
        {
          team_id: team.id,
          registration_id: team.registration_id,
          project_title: titleRes.data,
          file_name: cleanFileName,
          file_size: input.bytes.byteLength,
          mime_type: detected.mimeType,
          storage_path: storagePath,
          updated_at: nowIso,
        },
        { onConflict: 'team_id' },
      )
      .select('registration_id, project_title, file_name, file_size, mime_type, storage_path, uploaded_at, updated_at')
      .single();

    if (dbErr) {
      console.error('Supabase submission upsert error:', dbErr);
      return { status: 500, body: { error: 'Failed to save submission metadata.' } };
    }

    if (existing?.storage_path && existing.storage_path !== storagePath) {
      await supabase.storage.from(SUBMISSIONS_BUCKET).remove([existing.storage_path]);
    }

    return { status: 200, body: { submission: saved } };
  } catch (err) {
    if (err instanceof ConfigError) {
      return { status: 503, body: { error: err.message } };
    }
    console.error('Submission error:', err);
    return { status: 500, body: { error: 'Internal server error.' } };
  }
}
