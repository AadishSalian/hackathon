# Vice Hacks 2026 — Registration & PPT Submission Platform

## Vision
Unified Next.js (App Router) + TypeScript web app combining the Vice Hacks 2026 landing page with a secure team registration and PPT submission portal backed by Supabase, Cloudflare Turnstile, and Upstash Redis.

## Stack
- **Framework**: Next.js (App Router) + TypeScript
- **Database & Storage**: Supabase (Postgres + Storage in Phase 2)
- **Bot Protection**: Cloudflare Turnstile
- **Rate Limiting**: Upstash Redis (per-IP sliding window)
- **Validation**: Zod

## Core Constraints (Phase 1)
- Exactly 3 team members per registration: 1 Team Leader + 2 Participants.
- Fields per member: full name, email, phone, college name, role (`leader` | `participant`), and optional IEEE Membership ID.
- Team name and track selection on registration.
- Unique backend-generated `registration_id` (e.g., `VH26-XXXXXX`) and `created_at` timestamp persisted in Supabase and returned on success.
