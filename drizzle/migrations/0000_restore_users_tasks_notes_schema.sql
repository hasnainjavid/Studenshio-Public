-- Create users table for tracking initialization
CREATE TABLE public.users (
  id UUID PRIMARY KEY,
  is_guest BOOLEAN NOT NULL DEFAULT false,
  has_initialized BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create tasks table
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT CHECK (category IN ('study', 'class', 'personal')),
  time TEXT,
  notes TEXT,
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')),
  tag TEXT,
  completed BOOLEAN NOT NULL DEFAULT false,
  deleted BOOLEAN NOT NULL DEFAULT false,
  deleted_at TIMESTAMP WITH TIME ZONE,
  date TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create notes table
CREATE TABLE public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT,
  subject TEXT NOT NULL,
  pinned BOOLEAN NOT NULL DEFAULT false,
  deleted BOOLEAN NOT NULL DEFAULT false,
  deleted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- Users policies (users can only access their own row)
CREATE POLICY "Users can view own row" ON public.users FOR SELECT USING (id = auth.uid() OR id::text = current_setting('app.guest_user_id', true));
CREATE POLICY "Users can insert own row" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own row" ON public.users FOR UPDATE USING (id = auth.uid() OR id::text = current_setting('app.guest_user_id', true));

-- Tasks policies
CREATE POLICY "Users can view own tasks" ON public.tasks FOR SELECT USING (user_id = auth.uid() OR user_id::text = current_setting('app.guest_user_id', true));
CREATE POLICY "Users can insert own tasks" ON public.tasks FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own tasks" ON public.tasks FOR UPDATE USING (user_id = auth.uid() OR user_id::text = current_setting('app.guest_user_id', true));
CREATE POLICY "Users can delete own tasks" ON public.tasks FOR DELETE USING (user_id = auth.uid() OR user_id::text = current_setting('app.guest_user_id', true));

-- Notes policies
CREATE POLICY "Users can view own notes" ON public.notes FOR SELECT USING (user_id = auth.uid() OR user_id::text = current_setting('app.guest_user_id', true));
CREATE POLICY "Users can insert own notes" ON public.notes FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own notes" ON public.notes FOR UPDATE USING (user_id = auth.uid() OR user_id::text = current_setting('app.guest_user_id', true));
CREATE POLICY "Users can delete own notes" ON public.notes FOR DELETE USING (user_id = auth.uid() OR user_id::text = current_setting('app.guest_user_id', true));

-- Create indexes for performance
CREATE INDEX idx_tasks_user_id ON public.tasks(user_id);
CREATE INDEX idx_notes_user_id ON public.notes(user_id);

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_notes_updated_at BEFORE UPDATE ON public.notes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();