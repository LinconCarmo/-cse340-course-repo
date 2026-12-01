ALTER TABLE public.project
    ADD COLUMN IF NOT EXISTS location VARCHAR(255) NOT NULL DEFAULT 'To be determined';
