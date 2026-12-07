-- Link each PPT submission explicitly to the team's backend-generated registration_id

ALTER TABLE public.submissions
  ADD COLUMN IF NOT EXISTS registration_id text;

UPDATE public.submissions AS s
SET registration_id = t.registration_id
FROM public.teams AS t
WHERE s.team_id = t.id
  AND s.registration_id IS NULL;

ALTER TABLE public.submissions
  ALTER COLUMN registration_id SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'submissions_registration_id_key'
  ) THEN
    ALTER TABLE public.submissions
      ADD CONSTRAINT submissions_registration_id_key UNIQUE (registration_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'submissions_registration_id_fkey'
  ) THEN
    ALTER TABLE public.submissions
      ADD CONSTRAINT submissions_registration_id_fkey
      FOREIGN KEY (registration_id)
      REFERENCES public.teams(registration_id)
      ON UPDATE CASCADE
      ON DELETE CASCADE;
  END IF;
END $$;
