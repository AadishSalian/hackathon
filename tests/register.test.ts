import assert from 'node:assert/strict';
import test from 'node:test';
import { processRegistration } from '../src/lib/register';
import { generateRegistrationId, registrationSchema } from '../src/lib/validation';

function validPayload() {
  return {
    teamName: 'Neon Syndicate',
    trackId: 'ai-syndicate',
    turnstileToken: 'test-token',
    members: [
      {
        role: 'leader',
        fullName: 'Ada Lovelace',
        email: 'Ada@College.EDU',
        phone: '+91 98765 43210',
        collegeName: 'Vice Institute of Tech',
        ieeeMemberId: 'IEEE-998877',
      },
      {
        role: 'participant',
        fullName: 'Grace Hopper',
        email: 'grace@college.edu',
        phone: '9876543211',
        collegeName: 'Vice Institute of Tech',
        ieeeMemberId: '',
      },
      {
        role: 'participant',
        fullName: 'Alan Turing',
        email: 'alan@college.edu',
        phone: '9876543212',
        collegeName: 'Leonida State',
      },
    ],
  };
}

test('registrationSchema accepts valid 3-member squad and normalizes fields', () => {
  const res = registrationSchema.safeParse(validPayload());
  assert.equal(res.success, true);
  if (res.success) {
    assert.equal(res.data.members[0].email, 'ada@college.edu');
    assert.equal(res.data.members[0].ieeeMemberId, 'IEEE-998877');
    assert.equal(res.data.members[1].ieeeMemberId, null);
    assert.equal(res.data.members[2].ieeeMemberId, null);
  }
});

test('registrationSchema requires exactly 3 members and 1 leader', () => {
  const twoMembers = validPayload();
  twoMembers.members = twoMembers.members.slice(0, 2);
  assert.equal(registrationSchema.safeParse(twoMembers).success, false);

  const twoLeaders = validPayload();
  twoLeaders.members[1].role = 'leader';
  assert.equal(registrationSchema.safeParse(twoLeaders).success, false);

  const dupEmail = validPayload();
  dupEmail.members[1].email = 'ada@college.edu';
  assert.equal(registrationSchema.safeParse(dupEmail).success, false);
});

test('generateRegistrationId uses VH26- prefix and 6 unambiguous chars', () => {
  const id = generateRegistrationId();
  assert.match(id, /^VH26-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/);
});

test('processRegistration returns 429 when rate limited', async () => {
  const res = await processRegistration(validPayload(), '1.2.3.4', {
    checkRateLimit: async () => ({
      success: false,
      limit: 5,
      remaining: 0,
      reset: Date.now() + 30_000,
      pending: Promise.resolve(),
    }),
  });
  assert.equal(res.status, 429);
  assert.ok(Number(res.headers?.['Retry-After']) >= 1);
});

test('processRegistration returns 403 when Turnstile fails', async () => {
  const res = await processRegistration(validPayload(), '1.2.3.4', {
    checkRateLimit: async () => ({
      success: true,
      limit: 5,
      remaining: 4,
      reset: Date.now() + 60_000,
      pending: Promise.resolve(),
    }),
    verifyTurnstile: async () => ({ success: false, errorCodes: ['invalid-input-response'] }),
  });
  assert.equal(res.status, 403);
});

test('processRegistration retries ID collision and returns 201 with registrationId and createdAt', async () => {
  let calls = 0;
  const fakeSupabase = {
    rpc: async (_fn: string, params: { p_registration_id: string }) => {
      calls++;
      if (calls === 1) {
        return {
          data: null,
          error: { code: '23505', message: 'duplicate key value violates unique constraint "teams_registration_id_key"' },
        };
      }
      return {
        data: [
          {
            team_uuid: '00000000-0000-0000-0000-000000000001',
            registration_id: params.p_registration_id,
            created_at: '2026-12-07T15:00:00.000Z',
          },
        ],
        error: null,
      };
    },
  };

  const ids = ['VH26-AAAAAA', 'VH26-BBBBBB'];
  const res = await processRegistration(validPayload(), '1.2.3.4', {
    checkRateLimit: async () => ({
      success: true,
      limit: 5,
      remaining: 4,
      reset: Date.now() + 60_000,
      pending: Promise.resolve(),
    }),
    verifyTurnstile: async () => ({ success: true, errorCodes: [] }),
    getSupabase: () => fakeSupabase as never,
    createId: () => ids.shift() ?? 'VH26-CCCCCC',
    createToken: () => 'signed-session-token',
  });

  assert.equal(calls, 2);
  assert.equal(res.status, 201);
  assert.equal(res.sessionToken, 'signed-session-token');
  assert.equal(res.body.registrationId, 'VH26-BBBBBB');
  assert.equal(res.body.createdAt, '2026-12-07T15:00:00.000Z');
  assert.equal(res.body.membersCount, 3);
});
