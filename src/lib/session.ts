import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { ConfigError } from './turnstile';

export const SESSION_COOKIE_NAME = 'vh26_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export interface LeaderSession {
  teamId: string;
  registrationId: string;
  leaderEmail: string;
  exp: number;
}

function getSigningSecret(): string {
  // shortcut: falls back to service-role key if SESSION_SECRET is unset; set SESSION_SECRET in prod for key rotation
  const secret = process.env.SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) {
    throw new ConfigError('SESSION_SECRET or SUPABASE_SERVICE_ROLE_KEY is not configured');
  }
  return secret;
}

function signPayload(encoded: string, secret: string): string {
  return createHmac('sha256', secret).update(encoded).digest('base64url');
}

export function createSessionToken(
  data: Omit<LeaderSession, 'exp'>,
  nowMs = Date.now(),
): string {
  const payload: LeaderSession = {
    ...data,
    exp: Math.floor(nowMs / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encoded, getSigningSecret());
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined,
  nowMs = Date.now(),
): LeaderSession | null {
  if (!token) return null;
  const dot = token.indexOf('.');
  if (dot <= 0) return null;

  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!encoded || !sig) return null;

  const expected = signPayload(encoded, getSigningSecret());
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as LeaderSession;
    if (
      !parsed.teamId ||
      !parsed.registrationId ||
      !parsed.leaderEmail ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Math.floor(nowMs / 1000)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getLeaderSessionFromCookies(): Promise<LeaderSession | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE_NAME)?.value);
}

export function sessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}
