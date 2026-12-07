import { NextResponse } from 'next/server';
import { getClientIp } from '@/lib/ratelimit';
import { getLeaderSessionFromCookies } from '@/lib/session';
import { MAX_PPT_BYTES, processSubmission } from '@/lib/submission';

export async function POST(request: Request) {
  const session = await getLeaderSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { error: 'Team leader login required before uploading a deck.' },
      { status: 401 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid multipart form data.' }, { status: 400 });
  }

  const projectTitle = String(form.get('projectTitle') ?? '');
  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Please attach a presentation file.' }, { status: 400 });
  }
  if (file.size > MAX_PPT_BYTES) {
    return NextResponse.json({ error: 'File exceeds the 25 MB size limit.' }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const ip = getClientIp(request.headers);
  const result = await processSubmission(
    session,
    { projectTitle, fileName: file.name, bytes },
    ip,
  );

  return NextResponse.json(result.body, {
    status: result.status,
    headers: result.headers,
  });
}
