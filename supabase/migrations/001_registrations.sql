-- Phase 1: Hackathon Team Registration Schema
-- Run this in Supabase SQL Editor or via `supabase db push`

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id text NOT NULL UNIQUE,
  team_name text NOT NULL,
  track_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS teams_team_name_lower_idx
  ON public.teams (lower(team_name));

CREATE TABLE IF NOT EXISTS public.team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('leader', 'participant')),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  college_name text NOT NULL,
  ieee_member_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS team_members_one_leader_idx
  ON public.team_members (team_id)
  WHERE role = 'leader';

CREATE UNIQUE INDEX IF NOT EXISTS team_members_email_lower_idx
  ON public.team_members (lower(email));

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- Atomic team + 3-member insert executed via server-side service_role only
CREATE OR REPLACE FUNCTION public.create_team_registration(
  p_registration_id text,
  p_team_name text,
  p_track_id text,
  p_members jsonb
)
RETURNS TABLE (
  team_uuid uuid,
  registration_id text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team_id uuid;
  v_reg_id text;
  v_created_at timestamptz;
  v_leader_count int;
BEGIN
  IF jsonb_typeof(p_members) <> 'array' OR jsonb_array_length(p_members) <> 3 THEN
    RAISE EXCEPTION 'Exactly 3 team members are required' USING ERRCODE = '22023';
  END IF;

  SELECT count(*) INTO v_leader_count
  FROM jsonb_array_elements(p_members) AS m
  WHERE m->>'role' = 'leader';

  IF v_leader_count <> 1 THEN
    RAISE EXCEPTION 'Exactly 1 team leader is required' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.teams (registration_id, team_name, track_id)
  VALUES (p_registration_id, trim(p_team_name), trim(p_track_id))
  RETURNING id, teams.registration_id, teams.created_at
  INTO v_team_id, v_reg_id, v_created_at;

  INSERT INTO public.team_members (
    team_id,
    role,
    full_name,
    email,
    phone,
    college_name,
    ieee_member_id
  )
  SELECT
    v_team_id,
    m->>'role',
    trim(m->>'fullName'),
    lower(trim(m->>'email')),
    trim(m->>'phone'),
    trim(m->>'collegeName'),
    NULLIF(trim(COALESCE(m->>'ieeeMemberId', '')), '')
  FROM jsonb_array_elements(p_members) AS m;

  RETURN QUERY SELECT v_team_id, v_reg_id, v_created_at;
END;
$$;

REVOKE ALL ON FUNCTION public.create_team_registration(text, text, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_team_registration(text, text, text, jsonb) TO service_role;
