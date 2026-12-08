CREATE TABLE IF NOT EXISTS public.project_volunteer (
    account_id INTEGER NOT NULL
        REFERENCES public.account (account_id) ON DELETE CASCADE,
    project_id INTEGER NOT NULL
        REFERENCES public.project (project_id) ON DELETE CASCADE,
    PRIMARY KEY (account_id, project_id)
);
