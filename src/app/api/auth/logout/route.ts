import { NextResponse } from 'next/server';
import { sessionCookieOptions } from '@/lib/session';

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    ...sessionCookieOptions(0),
    value: '',
  });
  return response;
}
