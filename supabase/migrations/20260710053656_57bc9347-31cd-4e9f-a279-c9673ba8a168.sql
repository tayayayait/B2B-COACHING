
ALTER TABLE public.project_members
  ADD CONSTRAINT project_members_user_id_profiles_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.goals
  ADD CONSTRAINT goals_coachee_id_profiles_fkey
  FOREIGN KEY (coachee_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.sessions
  ADD CONSTRAINT sessions_coachee_id_profiles_fkey
  FOREIGN KEY (coachee_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.action_items
  ADD CONSTRAINT action_items_coachee_id_profiles_fkey
  FOREIGN KEY (coachee_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
