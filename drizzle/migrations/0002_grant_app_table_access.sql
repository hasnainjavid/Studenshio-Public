GRANT SELECT, INSERT, UPDATE, DELETE ON public.users, public.tasks, public.notes TO anon, authenticated;
GRANT ALL ON public.users, public.tasks, public.notes TO service_role;