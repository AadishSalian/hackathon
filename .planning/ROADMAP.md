# Roadmap

## Milestone 1: Backend & Registration Foundation

### Phase 1: Next.js Migration & Team Registration
- **Status**: Completed
- **Goal**: Migrate the Vite React landing page into Next.js App Router + TypeScript, add Supabase schema, Cloudflare Turnstile + Upstash Redis protection, `POST /api/register`, and `/register` team entry page (exactly 3 members: 1 Leader + 2 Participants, optional IEEE Membership ID + college name per member, unique registration ID + timestamp).
- **Deliverables**:
  - Next.js App Router + TypeScript setup (`src/app/`, `tsconfig.json`, `next.config.ts`)
  - Existing landing page preserved on `/` (`src/app/page.tsx`)
  - Supabase SQL migration (`supabase/migrations/001_registrations.sql`)
  - Security & validation (`src/lib/validation.ts`, `src/lib/turnstile.ts`, `src/lib/ratelimit.ts`, `src/lib/supabase.ts`)
  - Registration API (`src/app/api/register/route.ts`)
  - Team registration page (`src/app/register/page.tsx`)
  - Verification unit test/check script

### Phase 2: PPT Upload & Submission Storage
- **Status**: Completed
- **Goal**: Allow registered team leaders (via leader email + unique team code login) to upload `.ppt`/`.pptx`/`.pdf` pitch decks (max 25 MB) to Supabase Storage, validate file magic bytes/size, and store/replace submission metadata in Supabase.

### Phase 3: Portal Enhancements
- **Status**: Planned
- **Goal**: PPT evaluations, team lookup/status dashboard, and organizer review tools.
