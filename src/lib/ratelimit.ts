import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { ConfigError } from './turnstile';

const limiters = new Map<string, Ratelimit>();

function getLimiter(prefix: string, maxRequests: number): Ratelimit {
  const key = `${prefix}:${maxRequests}`;
  const existing = limiters.get(key);
  if (existing) return existing;

  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    throw new ConfigError('Upstash Redis environment variables are not configured');
  }

  const created = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(maxRequests, '10 m'),
    analytics: false,
    prefix,
  });
  limiters.set(key, created);
  return created;
}

export function getClientIp(headers: Headers): string {
  const cfIp = headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;

  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (forwarded) return forwarded;

  return headers.get('x-real-ip')?.trim() || 'unknown';
}

export async function checkRateLimit(prefix: string, ip: string, maxRequests = 10) {
  return getLimiter(prefix, maxRequests).limit(ip);
}

export async function checkRegisterRateLimit(ip: string) {
  return checkRateLimit('vh26:register', ip, 5);
}
