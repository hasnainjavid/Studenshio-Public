-- Drop the overly permissive INSERT policies
DROP POLICY "Users can insert own row" ON public.users;
DROP POLICY "Users can insert own tasks" ON public.tasks;
DROP POLICY "Users can insert own notes" ON public.notes;

-- Create proper INSERT policies that validate the user_id
CREATE POLICY "Users can insert own row" ON public.users FOR INSERT WITH CHECK (id = auth.uid() OR is_guest = true);
CREATE POLICY "Users can insert own tasks" ON public.tasks FOR INSERT WITH CHECK (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = user_id AND is_guest = true));
CREATE POLICY "Users can insert own notes" ON public.notes FOR INSERT WITH CHECK (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = user_id AND is_guest = true));