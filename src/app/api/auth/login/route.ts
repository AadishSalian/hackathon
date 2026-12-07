import { NextResponse } from 'next/server';
import { getClientIp } from '@/lib/ratelimit';
import { sessionCookieOptions } from '@/lib/session';
import { processLeaderLogin } from '@/lib/submission';

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const ip = getClientIp(request.headers);
  const result = await processLeaderLogin(rawBody, ip);
  const response = NextResponse.json(result.body, {
    status: result.status,
    headers: result.headers,
  });

  if (result.status === 200 && result.sessionToken) {
    response.cookies.set({
      ...sessionCookieOptions(),
      value: result.sessionToken,
    });
  }

  return response;
}
