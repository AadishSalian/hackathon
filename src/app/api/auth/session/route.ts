import { NextResponse } from 'next/server';
import { getLeaderSessionFromCookies } from '@/lib/session';
import { loadTeamPortalData } from '@/lib/submission';

export async function GET() {
  const session = await getLeaderSessionFromCookies();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const portal = await loadTeamPortalData(session.teamId);
  if (!portal) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({ authenticated: true, ...portal });
}
