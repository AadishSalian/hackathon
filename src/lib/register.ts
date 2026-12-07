import { checkRegisterRateLimit } from './ratelimit';
import { createSessionToken } from './session';
import { getSupabaseAdmin } from './supabase';
import { ConfigError, verifyTurnstileToken } from './turnstile';
import { generateRegistrationId, registrationSchema } from './validation';

export interface RegisterDeps {
  checkRateLimit?: typeof checkRegisterRateLimit;
  verifyTurnstile?: typeof verifyTurnstileToken;
  getSupabase?: typeof getSupabaseAdmin;
  createId?: typeof generateRegistrationId;
  createToken?: typeof createSessionToken;
}

export interface RegisterResult {
  status: number;
  headers?: Record<string, string>;
  sessionToken?: string;
  body: Record<string, unknown>;
}

export async function processRegistration(
  rawBody: unknown,
  ip: string,
  deps: RegisterDeps = {},
): Promise<RegisterResult> {
  const checkRateLimit = deps.checkRateLimit ?? checkRegisterRateLimit;
  const verifyTurnstile = deps.verifyTurnstile ?? verifyTurnstileToken;
  const getSupabase = deps.getSupabase ?? getSupabaseAdmin;
  const createId = deps.createId ?? generateRegistrationId;
  const createToken = deps.createToken ?? createSessionToken;

  try {
    const rate = await checkRateLimit(ip);
    if (!rate.success) {
      const retryAfter = Math.max(1, Math.ceil((rate.reset - Date.now()) / 1000));
      return {
        status: 429,
        headers: { 'Retry-After': String(retryAfter) },
        body: { error: 'Too many registration attempts. Please try again later.' },
      };
    }

    const parsed = registrationSchema.safeParse(rawBody);
    if (!parsed.success) {
      return {
        status: 400,
        body: {
          error: parsed.error.issues[0]?.message ?? 'Invalid registration data',
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join('.'),
            message: i.message,
          })),
        },
      };
    }

    const { teamName, trackId, turnstileToken, members } = parsed.data;

    const turnstile = await verifyTurnstile(turnstileToken, ip);
    if (!turnstile.success) {
      return {
        status: 403,
        body: { error: 'Bot verification failed. Please retry the check.' },
      };
    }

    const supabase = getSupabase();

    for (let attempt = 0; attempt < 3; attempt++) {
      const registrationId = createId();
      const { data, error } = await supabase.rpc('create_team_registration', {
        p_registration_id: registrationId,
        p_team_name: teamName,
        p_track_id: trackId,
        p_members: members,
      });

      if (!error) {
        const row = Array.isArray(data) ? data[0] : data;
        const resolvedRegId = row?.registration_id ?? registrationId;
        const leader = members.find((m) => m.role === 'leader');
        const sessionToken =
          row?.team_uuid && leader
            ? createToken({
                teamId: row.team_uuid,
                registrationId: resolvedRegId,
                leaderEmail: leader.email,
              })
            : undefined;

        return {
          status: 201,
          sessionToken,
          body: {
            registrationId: resolvedRegId,
            teamName,
            trackId,
            createdAt: row?.created_at ?? new Date().toISOString(),
            membersCount: members.length,
          },
        };
      }

      if (error.code === '23505') {
        const msg = error.message ?? '';
        if (msg.includes('registration_id')) continue;
        if (msg.includes('team_name')) {
          return { status: 409, body: { error: 'A team with this name is already registered.' } };
        }
        if (msg.includes('email')) {
          return {
            status: 409,
            body: { error: 'One of the participant emails is already registered.' },
          };
        }
        return { status: 409, body: { error: 'Duplicate registration entry.' } };
      }

      console.error('Supabase registration error:', error);
      return { status: 500, body: { error: 'Failed to save team registration.' } };
    }

    return { status: 500, body: { error: 'Could not allocate a unique registration ID.' } };
  } catch (err) {
    if (err instanceof ConfigError) {
      return { status: 503, body: { error: err.message } };
    }
    console.error('Unexpected registration error:', err);
    return { status: 500, body: { error: 'Internal server error.' } };
  }
}
