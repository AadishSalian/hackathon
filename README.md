# Vice Hacks 2026 — Registration & PPT Submission Platform

Next.js (App Router + TypeScript) landing site, 3-member squad registration, leader portal, and PPT submission platform backed by Supabase, Cloudflare Turnstile, and Upstash Redis.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` (or `.env`) and fill in your credentials:
   - `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY`
   - `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`
   - `SESSION_SECRET` (optional; falls back to `SUPABASE_SERVICE_ROLE_KEY` if omitted)
3. Run the SQL migrations in your Supabase SQL Editor in order:
   - `supabase/migrations/001_registrations.sql`
   - `supabase/migrations/002_submissions.sql`
   - `supabase/migrations/003_link_submission_registration_id.sql`
4. Start the dev server:
   ```bash
   npm run dev        # http://localhost:3000
   ```

## Routes & API

- `/` — Hackathon landing page (`src/App.jsx`, configured via `src/config/hackathonData.js`)
- `/register` — 3-member team registration (1 Team Leader + 2 Participants, college name, optional IEEE Membership ID, Cloudflare Turnstile check). Issues a unique `VH26-XXXXXX` team code and creation timestamp.
- `/dashboard` (also `/submit`) — Team Dashboard & PPT upload (only available after completing 3-member registration; Team Leader login via `email` + unique team code, uploads `.ppt`/`.pptx`/`.pdf` up to 25 MB linked to `registration_id` in Supabase).
- `POST /api/register` — Rate-limited (`5 / 10m` per IP), Turnstile-verified, atomic team + 3-member insert via `create_team_registration`.
- `POST /api/auth/login`, `GET /api/auth/session`, `POST /api/auth/logout` — Signed `HttpOnly` leader session cookie (`vh26_session`).
- `POST /api/submit` — Authenticated leader PPT upload/replacement (`10 / 10m` per IP). Note: on serverless hosts with smaller request-body caps (e.g. Vercel's 4.5 MB limit), large decks up to 25 MB would need direct signed-URL uploads.

## Checks

- `npm run typecheck` (`tsc --noEmit`)
- `npm run build` (`next build`)

## Where Things Go

- Text, dates, tracks, schedule, prizes, sponsors, FAQ -> `src/config/hackathonData.js`
- Colors & styles -> `src/app/globals.css`
- Landing page sections -> `src/App.jsx`, `src/components/HeistBoard.jsx`
- Backend validation, Turnstile, Redis, session & submission logic -> `src/lib/`
- Database & storage migrations -> `supabase/migrations/`
- Images -> `public/img/`
