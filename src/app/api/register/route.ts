import { NextResponse } from 'next/server';
import { getClientIp } from '@/lib/ratelimit';
import { processRegistration } from '@/lib/register';

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const ip = getClientIp(request.headers);
  const result = await processRegistration(rawBody, ip);
  return NextResponse.json(result.body, {
    status: result.status,
    headers: result.headers,
  });
}
