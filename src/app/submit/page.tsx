'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import ResourceBadge from '@/components/ResourceBadge';
import { HACKATHON_CONFIG as C } from '@/config/hackathonData';

interface TeamInfo {
  id: string;
  registration_id: string;
  team_name: string;
  track_id: string;
  created_at: string;
}

interface MemberInfo {
  role: 'leader' | 'participant';
  full_name: string;
  email: string;
  phone: string;
  college_name: string;
  ieee_member_id: string | null;
}

interface SubmissionInfo {
  registration_id?: string;
  project_title: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  storage_path: string;
  uploaded_at: string;
  updated_at: string;
}

interface PortalData {
  team: TeamInfo;
  members: MemberInfo[];
  submission: SubmissionInfo | null;
}

const MAX_BYTES = 25 * 1024 * 1024;

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function SubmitPage() {
  const [checking, setChecking] = useState(true);
  const [portal, setPortal] = useState<PortalData | null>(null);

  const [email, setEmail] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [projectTitle, setProjectTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploadBusy, setUploadBusy] = useState(false);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const codeParam = new URLSearchParams(window.location.search).get('code');
    if (codeParam) setTeamCode(codeParam.toUpperCase());

    fetch('/api/auth/session')
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as PortalData & { authenticated: boolean };
      })
      .then((data) => {
        if (data?.team) {
          setPortal(data);
          setProjectTitle(data.submission?.project_title ?? '');
        }
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoginBusy(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, teamCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed.');
        return;
      }
      setPortal(data as PortalData);
      setProjectTitle((data as PortalData).submission?.project_title ?? '');
    } catch {
      setError('Network error while signing in.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!file) {
      setError('Select a .ppt, .pptx, or .pdf presentation file.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('File exceeds the 25 MB maximum size.');
      return;
    }

    const formData = new FormData();
    formData.append('projectTitle', projectTitle);
    formData.append('file', file);

    setUploadBusy(true);
    try {
      const res = await fetch('/api/submit', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Upload failed.');
        return;
      }
      setPortal((prev) => (prev ? { ...prev, submission: data.submission } : prev));
      setFile(null);
      setNotice('Pitch deck uploaded and saved. Re-uploading will replace this deck.');
    } catch {
      setError('Network error while uploading presentation.');
    } finally {
      setUploadBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setPortal(null);
    setNotice('');
    setError('');
  };

  const trackTitle =
    C.tracks.find((t) => t.id === portal?.team.track_id)?.title ?? portal?.team.track_id ?? '';

  return (
    <main className="reg-page">
      <header className="reg-top">
        <Link href="/" className="reg-back mono">
          ← BACK TO {C.name}
        </Link>
        <div className="reg-top-links">
          <Link href="/register" className="mono reg-link-pill">
            NEW REGISTRATION
          </Link>
          <span className="mono reg-badge">TEAM DASHBOARD // PPT SUBMISSION</span>
        </div>
      </header>

      <section className="reg-shell">
        <div className="reg-head">
          <p className="mono tag">OPERATION: DECK DROP</p>
          <h1 className="big">TEAM DASHBOARD</h1>
          <p className="reg-sub">
            Only teams that have completed 3-member registration can upload a PPT. Sign in as
            Team Leader with your registered email and unique team code to manage your squad
            and upload or replace your deck (.ppt, .pptx, .pdf, max 25 MB).
          </p>
        </div>

        {checking ? (
          <div className="reg-card">
            <p className="mono">CHECKING LEADER SESSION...</p>
          </div>
        ) : !portal ? (
          <form className="reg-form" onSubmit={handleLogin}>
            <fieldset className="reg-card reg-card-leader">
              <legend className="mono">LEADER LOGIN</legend>
              <div className="reg-grid-2">
                <label className="reg-field">
                  <span className="mono">TEAM LEADER EMAIL *</span>
                  <input
                    type="email"
                    required
                    placeholder="leader@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>

                <label className="reg-field">
                  <span className="mono">UNIQUE TEAM CODE *</span>
                  <input
                    type="text"
                    required
                    placeholder="VH26-XXXXXX"
                    value={teamCode}
                    onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
                  />
                </label>
              </div>
            </fieldset>

            {error && (
              <div className="reg-alert" role="alert">
                {error}
              </div>
            )}

            <div className="reg-pass-actions">
              <button type="submit" className="btn big-btn reg-submit" disabled={loginBusy}>
                {loginBusy ? 'VERIFYING...' : 'SIGN IN AS TEAM LEADER →'}
              </button>
              <p className="mono reg-note">
                Need a team code first? <Link href="/register">Register your 3-member squad →</Link>
              </p>
            </div>
          </form>
        ) : (
          <div className="reg-form">
            <div className="reg-pass">
              <div className="reg-pass-top">
                <span className="mono">TEAM CODE: {portal.team.registration_id}</span>
                <button type="button" className="btn reg-copy" onClick={handleLogout}>
                  LOG OUT
                </button>
              </div>

              <div className="reg-meta-grid">
                <div>
                  <span className="mono">TEAM NAME</span>
                  <b>{portal.team.team_name}</b>
                </div>
                <div>
                  <span className="mono">TRACK</span>
                  <b>{trackTitle}</b>
                </div>
                <div>
                  <span className="mono">REGISTERED AT</span>
                  <b>{new Date(portal.team.created_at).toLocaleString()}</b>
                </div>
                <div>
                  <span className="mono">PPT STATUS</span>
                  <b>
                    {portal.submission
                      ? `SUBMITTED (${portal.submission.file_name})`
                      : 'NOT UPLOADED YET'}
                  </b>
                </div>
              </div>

              <div className="reg-summary">
                <span className="mono">SQUAD ROSTER</span>
                <ul>
                  {portal.members.map((m, idx) => (
                    <li key={idx}>
                      <b>{m.full_name}</b> ({m.role === 'leader' ? 'Team Leader' : 'Participant'}) —{' '}
                      {m.email} · {m.college_name}
                      {m.ieee_member_id ? ` · IEEE #${m.ieee_member_id}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <form className="reg-card" onSubmit={handleUpload}>
              <legend className="mono">
                {portal.submission ? 'REPLACE PITCH DECK' : 'UPLOAD PITCH DECK'}
              </legend>

              <div className="res-strip" style={{ margin: '0.75rem 0 1rem', justifyContent: 'flex-start' }}>
                <ResourceBadge label="PPT TEMPLATE" url={C.resources?.pptTemplateUrl} />
                <ResourceBadge label="HACKATHON BROCHURE" url={C.resources?.brochureUrl} />
              </div>

              {portal.submission && (
                <div className="reg-sub-box">
                  <span className="mono">
                    CURRENT SUBMISSION · LINKED TO TEAM ID{' '}
                    {portal.submission.registration_id ?? portal.team.registration_id}
                  </span>
                  <p>
                    <b>{portal.submission.project_title}</b> — {portal.submission.file_name} (
                    {formatBytes(portal.submission.file_size)}) · Updated{' '}
                    {new Date(portal.submission.updated_at).toLocaleString()}
                  </p>
                </div>
              )}

              <div className="reg-grid-2">
                <label className="reg-field">
                  <span className="mono">PROJECT TITLE *</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    placeholder="e.g. Autonomous Threat Mesh"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                  />
                </label>

                <label className="reg-field">
                  <span className="mono">PRESENTATION FILE (.PPT, .PPTX, .PDF · MAX 25 MB) *</span>
                  <input
                    type="file"
                    required
                    accept=".ppt,.pptx,.pdf,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>

              {error && (
                <div className="reg-alert" role="alert" style={{ marginTop: '1rem' }}>
                  {error}
                </div>
              )}
              {notice && (
                <div className="reg-success" role="status" style={{ marginTop: '1rem' }}>
                  {notice}
                </div>
              )}

              <div style={{ marginTop: '1.2rem' }}>
                {portal.members.length === 3 ? (
                  <button type="submit" className="btn big-btn reg-submit" disabled={uploadBusy}>
                    {uploadBusy
                      ? 'UPLOADING DECK...'
                      : portal.submission
                        ? 'REPLACE PITCH DECK →'
                        : 'UPLOAD PITCH DECK →'}
                  </button>
                ) : (
                  <div className="reg-alert" role="alert">
                    Complete 3-member team registration before uploading a PPT.
                  </div>
                )}
              </div>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}
