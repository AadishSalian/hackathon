import assert from 'node:assert/strict';
import test from 'node:test';
import { createSessionToken, verifySessionToken } from '../src/lib/session';
import {
  detectDeckFile,
  MAX_PPT_BYTES,
  processLeaderLogin,
  processSubmission,
} from '../src/lib/submission';

test('session tokens roundtrip, reject tampering, and expire', () => {
  process.env.SESSION_SECRET = 'test-secret-key';
  const now = 1_700_000_000_000;
  const token = createSessionToken(
    { teamId: 't1', registrationId: 'VH26-ABC234', leaderEmail: 'lead@college.edu' },
    now,
  );
  const parsed = verifySessionToken(token, now + 60_000);
  assert.equal(parsed?.registrationId, 'VH26-ABC234');

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifySessionToken(tampered, now + 60_000), null);
  assert.equal(verifySessionToken(token, now + 8 * 86400 * 1000), null);
});

test('detectDeckFile validates magic bytes and size limit', () => {
  assert.equal(
    detectDeckFile('pitch.pdf', new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]))?.ext,
    'pdf',
  );
  assert.equal(
    detectDeckFile('deck.pptx', new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14]))?.ext,
    'pptx',
  );
  assert.equal(
    detectDeckFile('legacy.ppt', new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]))?.ext,
    'ppt',
  );
  assert.equal(detectDeckFile('fake.pdf', new Uint8Array([0x50, 0x4b, 0x03, 0x04])), null);
  assert.equal(detectDeckFile('empty.pdf', new Uint8Array([])), null);
  assert.equal(detectDeckFile('huge.pdf', new Uint8Array(MAX_PPT_BYTES + 1)), null);
});

test('processLeaderLogin verifies leader email + team code and issues session token', async () => {
  process.env.SESSION_SECRET = 'test-secret-key';
  const okRate = async () => ({
    success: true,
    limit: 10,
    remaining: 9,
    reset: Date.now() + 60_000,
    pending: Promise.resolve(),
  });

  const makeDb = (leaderFound: boolean) => ({
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => {
            if (table === 'teams') {
              return {
                data: {
                  id: 'team-1',
                  registration_id: 'VH26-ABC234',
                  team_name: 'Neon',
                  track_id: 'ai-syndicate',
                  created_at: '2026-12-07T00:00:00Z',
                },
                error: null,
              };
            }
            return { data: null, error: null };
          },
          eq: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: leaderFound ? { id: 'm1' } : null,
                error: null,
              }),
            }),
          }),
          order: async () => ({ data: [], error: null }),
        }),
      }),
    }),
  });

  const fail = await processLeaderLogin(
    { email: 'notlead@college.edu', teamCode: 'VH26-ABC234' },
    '1.2.3.4',
    { checkLimit: okRate, getSupabase: () => makeDb(false) as never },
  );
  assert.equal(fail.status, 401);

  const ok = await processLeaderLogin(
    { email: 'lead@college.edu', teamCode: 'vh26-abc234' },
    '1.2.3.4',
    { checkLimit: okRate, getSupabase: () => makeDb(true) as never },
  );
  assert.equal(ok.status, 200);
  assert.ok(ok.sessionToken);
});

test('processSubmission rejects incomplete registration with 403', async () => {
  const incompleteSupabase = {
    from: (table: string) => ({
      select: () => ({
        eq: () =>
          table === 'teams'
            ? { maybeSingle: async () => ({ data: { id: 'team-1', registration_id: 'VH26-ABC234' }, error: null }) }
            : Promise.resolve({ count: 2, error: null }),
      }),
    }),
  };

  const res = await processSubmission(
    {
      teamId: 'team-1',
      registrationId: 'VH26-ABC234',
      leaderEmail: 'lead@college.edu',
      exp: Math.floor(Date.now() / 1000) + 3600,
    },
    {
      projectTitle: 'Neon Mesh',
      fileName: 'deck.pptx',
      bytes: new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14]),
    },
    '1.2.3.4',
    {
      checkLimit: async () => ({
        success: true,
        limit: 10,
        remaining: 9,
        reset: Date.now() + 60_000,
        pending: Promise.resolve(),
      }),
      getSupabase: () => incompleteSupabase as never,
    },
  );

  assert.equal(res.status, 403);
});

test('processSubmission links backend registration_id, stores deck, and removes old file', async () => {
  const removed: string[] = [];
  const uploaded: string[] = [];
  let savedPayload: Record<string, unknown> | null = null;

  const fakeSupabase = {
    from: (table: string) => ({
      select: () => ({
        eq: () => {
          if (table === 'teams') {
            return {
              maybeSingle: async () => ({
                data: { id: 'team-1', registration_id: 'VH26-ABC234' },
                error: null,
              }),
            };
          }
          if (table === 'team_members') {
            return Promise.resolve({ count: 3, error: null });
          }
          return {
            maybeSingle: async () => ({
              data: { storage_path: 'VH26-ABC234/deck.ppt' },
              error: null,
            }),
          };
        },
      }),
      upsert: (payload: Record<string, unknown>) => {
        savedPayload = payload;
        return {
          select: () => ({
            single: async () => ({
              data: {
                registration_id: 'VH26-ABC234',
                project_title: 'Neon Mesh',
                file_name: 'deck.pptx',
                file_size: 5,
                mime_type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                storage_path: 'VH26-ABC234/deck.pptx',
                uploaded_at: '2026-12-07T00:00:00Z',
                updated_at: '2026-12-07T00:05:00Z',
              },
              error: null,
            }),
          }),
        };
      },
    }),
    storage: {
      from: () => ({
        upload: async (path: string) => {
          uploaded.push(path);
          return { error: null };
        },
        remove: async (paths: string[]) => {
          removed.push(...paths);
          return { error: null };
        },
      }),
    },
  };

  const res = await processSubmission(
    {
      teamId: 'team-1',
      registrationId: 'VH26-ABC234',
      leaderEmail: 'lead@college.edu',
      exp: Math.floor(Date.now() / 1000) + 3600,
    },
    {
      projectTitle: 'Neon Mesh',
      fileName: 'deck.pptx',
      bytes: new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14]),
    },
    '1.2.3.4',
    {
      checkLimit: async () => ({
        success: true,
        limit: 10,
        remaining: 9,
        reset: Date.now() + 60_000,
        pending: Promise.resolve(),
      }),
      getSupabase: () => fakeSupabase as never,
    },
  );

  assert.equal(res.status, 200);
  assert.equal((savedPayload as Record<string, unknown> | null)?.registration_id, 'VH26-ABC234');
  assert.deepEqual(uploaded, ['VH26-ABC234/deck.pptx']);
  assert.deepEqual(removed, ['VH26-ABC234/deck.ppt']);
});
