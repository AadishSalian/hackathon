import { NextResponse } from 'next/server';
import { getClientIp } from '@/lib/ratelimit';
import { processRegistration } from '@/lib/register';
import { sessionCookieOptions } from '@/lib/session';

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const ip = getClientIp(request.headers);
  const result = await processRegistration(rawBody, ip);
  const response = NextResponse.json(result.body, {
    status: result.status,
    headers: result.headers,
  });

  if (result.status === 201 && result.sessionToken) {
    response.cookies.set({
      ...sessionCookieOptions(),
      value: result.sessionToken,
    });
  }

  return response;
}
