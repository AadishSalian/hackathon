'use client';

import { useCallback, useState, type FormEvent } from 'react';
import Link from 'next/link';
import TurnstileWidget from '@/components/TurnstileWidget';
import { HACKATHON_CONFIG as C } from '@/config/hackathonData';

type MemberRole = 'leader' | 'participant';

interface MemberForm {
  role: MemberRole;
  fullName: string;
  email: string;
  phone: string;
  collegeName: string;
  ieeeMemberId: string;
}

interface RegistrationSuccess {
  registrationId: string;
  teamName: string;
  trackId: string;
  createdAt: string;
  membersCount: number;
}

const emptyMember = (role: MemberRole): MemberForm => ({
  role,
  fullName: '',
  email: '',
  phone: '',
  collegeName: '',
  ieeeMemberId: '',
});

export default function RegisterPage() {
  const [teamName, setTeamName] = useState('');
  const [trackId, setTrackId] = useState(C.tracks[0]?.id ?? '');
  const [members, setMembers] = useState<MemberForm[]>([
    emptyMember('leader'),
    emptyMember('participant'),
    emptyMember('participant'),
  ]);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<RegistrationSuccess | null>(null);
  const [copied, setCopied] = useState(false);

  const handleToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const updateMember = (index: number, field: keyof MemberForm, value: string) => {
    setMembers((prev) =>
      prev.map((m, i) => {
        if (field === 'role' && value === 'leader') {
          return { ...m, role: i === index ? 'leader' : 'participant' };
        }
        if (i !== index) return m;
        return { ...m, [field]: value };
      }),
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!turnstileToken) {
      setError('Complete the verification check before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamName,
          trackId,
          turnstileToken,
          members,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed. Check your details and try again.');
        setResetSignal((n) => n + 1);
        return;
      }

      setReceipt(data as RegistrationSuccess);
    } catch {
      setError('Network error while submitting registration. Please try again.');
      setResetSignal((n) => n + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const copyId = async () => {
    if (!receipt) return;
    await navigator.clipboard.writeText(receipt.registrationId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const trackTitle =
    C.tracks.find((t) => t.id === (receipt?.trackId ?? trackId))?.title ?? trackId;

  return (
    <main className="reg-page">
      <header className="reg-top">
        <Link href="/" className="reg-back mono">
          ← BACK TO {C.name}
        </Link>
        <div className="reg-top-links">
          <Link href="/submit" className="mono reg-link-pill">
            LEADER LOGIN / UPLOAD PPT
          </Link>
          <span className="mono reg-badge">PHASE 01 // CREW REGISTRATION (3 OPERATIVES)</span>
        </div>
      </header>

      <section className="reg-shell">
        <div className="reg-head">
          <p className="mono tag">OPERATION: TEAM INTAKE</p>
          <h1 className="big">JOIN THE HEIST</h1>
          <p className="reg-sub">
            Register your 3-member squad (1 Team Leader + 2 Participants). Your unique
            Registration ID will be issued immediately for Phase 2 PPT submission.
          </p>
        </div>

        {receipt ? (
          <div className="reg-pass">
            <div className="reg-pass-top">
              <span className="mono">ENTRY PASS CONFIRMED</span>
              <span className="reg-pill">STATUS: LOCKED IN</span>
            </div>

            <div className="reg-id-box">
              <span className="mono">UNIQUE TEAM CODE / REGISTRATION ID</span>
              <div className="reg-id-row">
                <strong>{receipt.registrationId}</strong>
                <button type="button" className="btn reg-copy" onClick={copyId}>
                  {copied ? 'COPIED' : 'COPY CODE'}
                </button>
              </div>
            </div>

            <div className="reg-meta-grid">
              <div>
                <span className="mono">TEAM NAME</span>
                <b>{receipt.teamName}</b>
              </div>
              <div>
                <span className="mono">SELECTED TRACK</span>
                <b>{trackTitle}</b>
              </div>
              <div>
                <span className="mono">CREATED TIMESTAMP</span>
                <b>{new Date(receipt.createdAt).toLocaleString()}</b>
                <small className="mono">{receipt.createdAt}</small>
              </div>
              <div>
                <span className="mono">SQUAD SIZE</span>
                <b>{receipt.membersCount} MEMBERS</b>
              </div>
            </div>

            <div className="reg-summary">
              <span className="mono">REGISTERED CREW</span>
              <ul>
                {members.map((m, idx) => (
                  <li key={idx}>
                    <b>{m.fullName}</b> ({m.role === 'leader' ? 'Team Leader' : 'Participant'}) —{' '}
                    {m.collegeName}
                    {m.ieeeMemberId ? ` · IEEE #${m.ieeeMemberId}` : ''}
                  </li>
                ))}
              </ul>
            </div>

            <div className="reg-pass-actions">
              <div className="reg-btn-row">
                <Link href={`/submit?code=${receipt.registrationId}`} className="btn">
                  LEADER PORTAL / UPLOAD PPT →
                </Link>
                <Link href="/" className="btn reg-copy">
                  RETURN TO BRIEFING
                </Link>
              </div>
              <p className="mono reg-note">
                Save your Unique Team Code ({receipt.registrationId}). The Team Leader can sign
                in anytime with their email and this team code to upload or update the PPT deck.
              </p>
            </div>
          </div>
        ) : (
          <form className="reg-form" onSubmit={handleSubmit}>
            <fieldset className="reg-card">
              <legend className="mono">01 // SQUAD PROFILE</legend>
              <div className="reg-grid-2">
                <label className="reg-field">
                  <span className="mono">TEAM NAME *</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    placeholder="e.g. Neon Syndicate"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                  />
                </label>

                <label className="reg-field">
                  <span className="mono">HACKATHON TRACK *</span>
                  <select
                    required
                    value={trackId}
                    onChange={(e) => setTrackId(e.target.value)}
                  >
                    {C.tracks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.tag} — {t.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </fieldset>

            <div className="reg-members">
              {members.map((member, index) => {
                const isLeader = member.role === 'leader';
                return (
                  <fieldset
                    key={index}
                    className={`reg-card ${isLeader ? 'reg-card-leader' : ''}`}
                  >
                    <legend className="mono">
                      0{index + 2} // OPERATIVE {index + 1} ·{' '}
                      {isLeader ? 'TEAM LEADER' : 'PARTICIPANT'}
                    </legend>

                    <div className="reg-grid-2">
                      <label className="reg-field">
                        <span className="mono">ROLE *</span>
                        <select
                          value={member.role}
                          onChange={(e) => updateMember(index, 'role', e.target.value)}
                        >
                          <option value="leader">Team Leader</option>
                          <option value="participant">Participant</option>
                        </select>
                      </label>

                      <label className="reg-field">
                        <span className="mono">FULL NAME *</span>
                        <input
                          type="text"
                          required
                          minLength={2}
                          maxLength={100}
                          placeholder="Full name"
                          value={member.fullName}
                          onChange={(e) => updateMember(index, 'fullName', e.target.value)}
                        />
                      </label>

                      <label className="reg-field">
                        <span className="mono">EMAIL *</span>
                        <input
                          type="email"
                          required
                          placeholder="name@college.edu"
                          value={member.email}
                          onChange={(e) => updateMember(index, 'email', e.target.value)}
                        />
                      </label>

                      <label className="reg-field">
                        <span className="mono">PHONE *</span>
                        <input
                          type="tel"
                          required
                          placeholder="+91 98765 43210"
                          value={member.phone}
                          onChange={(e) => updateMember(index, 'phone', e.target.value)}
                        />
                      </label>

                      <label className="reg-field">
                        <span className="mono">COLLEGE NAME *</span>
                        <input
                          type="text"
                          required
                          minLength={2}
                          maxLength={150}
                          placeholder="Institute / University name"
                          value={member.collegeName}
                          onChange={(e) => updateMember(index, 'collegeName', e.target.value)}
                        />
                      </label>

                      <label className="reg-field">
                        <span className="mono">IEEE MEMBERSHIP ID (OPTIONAL)</span>
                        <input
                          type="text"
                          maxLength={32}
                          placeholder="Enter if IEEE member"
                          value={member.ieeeMemberId}
                          onChange={(e) => updateMember(index, 'ieeeMemberId', e.target.value)}
                        />
                      </label>
                    </div>
                  </fieldset>
                );
              })}
            </div>

            <div className="reg-footer">
              <div className="reg-verify">
                <span className="mono">HUMAN CHECK (CLOUDFLARE TURNSTILE)</span>
                <TurnstileWidget onToken={handleToken} resetSignal={resetSignal} />
              </div>

              {error && (
                <div className="reg-alert" role="alert">
                  {error}
                </div>
              )}

              <button type="submit" className="btn big-btn reg-submit" disabled={submitting}>
                {submitting ? 'LOCKING IN SQUAD...' : 'COMPLETE TEAM REGISTRATION →'}
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
