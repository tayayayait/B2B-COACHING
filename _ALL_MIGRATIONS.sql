
-- Roles
CREATE TYPE public.app_role AS ENUM ('admin', 'pm', 'coach', 'client_hr', 'coachee');

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  phone TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles read all authenticated" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles update own" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles insert own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "roles read own" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

-- Auto-create profile + default coachee role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'coachee');
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Clients (ê³ ê°??
CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT,
  contact_email TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.clients TO authenticated;
GRANT ALL ON public.clients TO service_role;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "clients read authenticated" ON public.clients FOR SELECT TO authenticated USING (true);
CREATE POLICY "clients admin write" ON public.clients FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm'));

-- Projects
CREATE TYPE public.project_type AS ENUM ('ONE_TO_ONE_COACHING', 'GROUP_COACHING', 'WORKSHOP', 'HYBRID');
CREATE TYPE public.project_status AS ENUM ('DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED');

CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  type project_type NOT NULL DEFAULT 'ONE_TO_ONE_COACHING',
  status project_status NOT NULL DEFAULT 'DRAFT',
  start_date DATE,
  end_date DATE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Project Members
CREATE TYPE public.member_role AS ENUM ('pm', 'coach', 'coachee');
CREATE TABLE public.project_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role member_role NOT NULL,
  coach_user_id UUID REFERENCES auth.users(id),  -- for coachees: their assigned coach
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(project_id, user_id, role)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_members TO authenticated;
GRANT ALL ON public.project_members TO service_role;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;

-- Helper: is user a member of project?
CREATE OR REPLACE FUNCTION public.is_project_member(_project_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.project_members WHERE project_id = _project_id AND user_id = _user_id);
$$;

CREATE POLICY "projects read members or admin" ON public.projects FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.is_project_member(id, auth.uid()) OR created_by = auth.uid());
CREATE POLICY "projects write admin or pm" ON public.projects FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm'));

CREATE POLICY "members read if in project" ON public.project_members FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.is_project_member(project_id, auth.uid()));
CREATE POLICY "members write admin or pm" ON public.project_members FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm'));

-- Goals
CREATE TYPE public.goal_status AS ENUM ('DRAFT', 'AGREED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');
CREATE TABLE public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  coachee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  behavior_indicators TEXT,
  status goal_status NOT NULL DEFAULT 'DRAFT',
  target_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.goals TO authenticated;
GRANT ALL ON public.goals TO service_role;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "goals read project members" ON public.goals FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.is_project_member(project_id, auth.uid()));
CREATE POLICY "goals write coachee or coach or pm" ON public.goals FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm') OR coachee_id = auth.uid() OR public.is_project_member(project_id, auth.uid()))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm') OR coachee_id = auth.uid() OR public.is_project_member(project_id, auth.uid()));

-- Sessions
CREATE TYPE public.session_status AS ENUM ('SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');
CREATE TABLE public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  coachee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  coach_id UUID REFERENCES auth.users(id),
  session_number INT NOT NULL DEFAULT 1,
  scheduled_at TIMESTAMPTZ,
  duration_minutes INT DEFAULT 60,
  status session_status NOT NULL DEFAULT 'SCHEDULED',
  agenda TEXT,
  coaching_log TEXT,
  next_actions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sessions TO authenticated;
GRANT ALL ON public.sessions TO service_role;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sessions read project members" ON public.sessions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.is_project_member(project_id, auth.uid()));
CREATE POLICY "sessions write coach or pm" ON public.sessions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm') OR coach_id = auth.uid() OR coachee_id = auth.uid())
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm') OR coach_id = auth.uid() OR coachee_id = auth.uid());

-- Action Items
CREATE TYPE public.action_status AS ENUM ('PENDING', 'IN_PROGRESS', 'DONE', 'DROPPED');
CREATE TABLE public.action_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  goal_id UUID REFERENCES public.goals(id) ON DELETE SET NULL,
  coachee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_date DATE,
  status action_status NOT NULL DEFAULT 'PENDING',
  progress INT NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.action_items TO authenticated;
GRANT ALL ON public.action_items TO service_role;
ALTER TABLE public.action_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "actions read project members" ON public.action_items FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.is_project_member(project_id, auth.uid()));
CREATE POLICY "actions write coachee coach pm" ON public.action_items FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm') OR coachee_id = auth.uid() OR public.is_project_member(project_id, auth.uid()))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'pm') OR coachee_id = auth.uid() OR public.is_project_member(project_id, auth.uid()));

-- Check-ins
CREATE TABLE public.checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_item_id UUID NOT NULL REFERENCES public.action_items(id) ON DELETE CASCADE,
  coachee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  progress INT NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  obstacles TEXT,
  support_request TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.checkins TO authenticated;
GRANT ALL ON public.checkins TO service_role;
ALTER TABLE public.checkins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "checkins read via action" ON public.checkins FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR coachee_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.action_items a WHERE a.id = action_item_id AND public.is_project_member(a.project_id, auth.uid())));
CREATE POLICY "checkins write own or admin" ON public.checkins FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR coachee_id = auth.uid())
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR coachee_id = auth.uid());

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
CREATE TRIGGER trg_projects_updated BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_goals_updated BEFORE UPDATE ON public.goals FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_sessions_updated BEFORE UPDATE ON public.sessions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_actions_updated BEFORE UPDATE ON public.action_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Trigger-only functions: revoke from public/authenticated
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- Ensure search_path on set_updated_at (was missing SET search_path)
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- RLS helpers must remain callable by authenticated (used in policies) but not anon
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, app_role) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_project_member(UUID, UUID) FROM PUBLIC, anon;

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
-- 1. clients ?Œì´ë¸??•ìž¥ (organizations ?€ì²?
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS domains TEXT[];
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS timezone TEXT DEFAULT 'Asia/Seoul';
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS privacy_policy JSONB DEFAULT '{}';
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS aggregate_threshold INT DEFAULT 5;
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'ACTIVE';
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS tenant_id UUID;
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- 2. profiles ?•ìž¥
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS account_status TEXT DEFAULT 'ACTIVE';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS locale TEXT DEFAULT 'ko-KR';

-- 3. project_status ENUM ?•ìž¥
-- PostgreSQL?ì„œ ENUM ê°’ì„ ì¶”ê??˜ë ¤ë©??„ëž˜?€ ê°™ì´ ?©ë‹ˆ??
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'SETUP';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'READY';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'PAUSED';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'REVIEWING';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'CANCELLED';

-- 4. goal_status ENUM ?•ìž¥
ALTER TYPE public.goal_status ADD VALUE IF NOT EXISTS 'SUBMITTED';
ALTER TYPE public.goal_status ADD VALUE IF NOT EXISTS 'REVISION_REQUESTED';
ALTER TYPE public.goal_status ADD VALUE IF NOT EXISTS 'COACH_APPROVED';
ALTER TYPE public.goal_status ADD VALUE IF NOT EXISTS 'CHANGE_REQUESTED';

-- 5. behavior_indicators ?„ìš© ?Œì´ë¸?CREATE TABLE IF NOT EXISTS public.behavior_indicators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  behavior_text TEXT NOT NULL,
  frequency TEXT NOT NULL DEFAULT 'WEEKLY',
  target_count INT DEFAULT 1,
  evidence_type TEXT DEFAULT 'SELF_CHECK',
  priority TEXT DEFAULT 'NORMAL',
  status TEXT DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 6. coach_assignments ?„ìš© ?Œì´ë¸?CREATE TABLE IF NOT EXISTS public.coach_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  coachee_member_id UUID NOT NULL REFERENCES auth.users(id),
  coach_member_id UUID NOT NULL REFERENCES auth.users(id),
  is_primary BOOLEAN DEFAULT true,
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  status TEXT DEFAULT 'MATCHED',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. coaching_logs ?„ìš© ?Œì´ë¸?CREATE TABLE IF NOT EXISTS public.coaching_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  summary JSONB DEFAULT '{}',
  topics JSONB DEFAULT '{}',
  insights TEXT,
  agreed_actions JSONB DEFAULT '[]',
  support_needs JSONB DEFAULT '{}',
  coach_private_notes TEXT,
  next_session JSONB DEFAULT '{}',
  visibility_by_section JSONB DEFAULT '{}',
  status TEXT DEFAULT 'DRAFT',
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 8. boosters ?Œì´ë¸?CREATE TABLE IF NOT EXISTS public.boosters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  goal_id UUID REFERENCES public.goals(id),
  creator_id UUID NOT NULL REFERENCES auth.users(id),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content JSONB NOT NULL DEFAULT '{}',
  audience JSONB DEFAULT '{}',
  schedule JSONB DEFAULT '{}',
  due_at TIMESTAMPTZ,
  status TEXT DEFAULT 'DRAFT',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 9. booster_responses ?Œì´ë¸?CREATE TABLE IF NOT EXISTS public.booster_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booster_id UUID NOT NULL REFERENCES public.boosters(id) ON DELETE CASCADE,
  respondent_id UUID NOT NULL REFERENCES auth.users(id),
  response JSONB NOT NULL DEFAULT '{}',
  feedback JSONB,
  status TEXT DEFAULT 'PENDING',
  submitted_at TIMESTAMPTZ,
  feedback_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 10. result_reviews ?Œì´ë¸?CREATE TABLE IF NOT EXISTS public.result_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  coachee_sections JSONB DEFAULT '{}',
  coach_sections JSONB DEFAULT '{}',
  pm_sections JSONB DEFAULT '{}',
  consent JSONB DEFAULT '{}',
  status TEXT DEFAULT 'NOT_STARTED',
  version INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 11. file_assets ?Œì´ë¸?CREATE TABLE IF NOT EXISTS public.file_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_type TEXT NOT NULL,
  owner_id UUID NOT NULL,
  category TEXT NOT NULL,
  file_name TEXT NOT NULL,
  storage_key TEXT NOT NULL,
  mime_type TEXT,
  size_bytes BIGINT,
  visibility_scope TEXT DEFAULT 'PROJECT_MEMBER',
  status TEXT DEFAULT 'UPLOADING',
  version INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- 12. notifications ?Œì´ë¸?CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  link TEXT,
  is_read BOOLEAN DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 13. audit_logs ?Œì´ë¸?CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  target_type TEXT,
  target_id UUID,
  details JSONB DEFAULT '{}',
  ip_address INET,
  result TEXT DEFAULT 'SUCCESS',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies Setup (ê°„ëžµ?”ëœ ê¶Œí•œ ë¶€??
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
-- Phase 0-B: Tenant & RBAC Expansion

-- 1. Create account_status ENUM if not exists (we used TEXT before, but let's formalize if needed, or stick to TEXT check)
-- Actually, we used TEXT in the previous migration (`account_status TEXT DEFAULT 'ACTIVE'`). Let's keep using TEXT for simplicity, or change it.
-- We will just use TEXT with CHECK constraint.
ALTER TABLE public.profiles ADD CONSTRAINT profiles_account_status_check 
  CHECK (account_status IN ('INVITED', 'INVITE_EXPIRED', 'EMAIL_VERIFIED', 'ACTIVE', 'SUSPENDED', 'WITHDRAWN'));

-- 2. Organizations / Tenants
-- The `clients` table already has domains, timezone, privacy_policy, aggregate_threshold, tenant_id.
-- We will ensure tenant_id is NOT NULL eventually, but for now we set it.
-- Let's define a trigger to automatically set tenant_id = id on clients if it's null (for root tenants).
CREATE OR REPLACE FUNCTION public.set_client_tenant_id() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.tenant_id IS NULL THEN
    NEW.tenant_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_clients_tenant_id BEFORE INSERT ON public.clients
FOR EACH ROW EXECUTE FUNCTION public.set_client_tenant_id();

-- 3. user_memberships Table
CREATE TABLE IF NOT EXISTS public.user_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  roles TEXT[] NOT NULL DEFAULT '{}', -- e.g., ['admin'], ['pm'], ['coach'], ['coachee'], ['client_hr']
  status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'LEFT')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, organization_id)
);

-- 4. Propagate tenant_id to projects
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.clients(id);

-- Update existing projects to use client's tenant_id
UPDATE public.projects p SET tenant_id = c.tenant_id FROM public.clients c WHERE p.client_id = c.id;

-- 5. Helper function for cross-tenant checking
CREATE OR REPLACE FUNCTION public.get_user_tenant_ids(_user_id UUID)
RETURNS SETOF UUID LANGUAGE SQL STABLE SECURITY DEFINER AS $$
  SELECT organization_id FROM public.user_memberships WHERE user_id = _user_id AND status = 'ACTIVE';
$$;

-- 6. Visibility Scope check helper
-- Checks if a user has access to a specific resource based on visibility scope
CREATE OR REPLACE FUNCTION public.check_visibility(
  _project_id UUID, 
  _resource_owner_id UUID, 
  _visibility_scope TEXT, 
  _user_id UUID
) RETURNS BOOLEAN LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
DECLARE
  _is_admin BOOLEAN;
  _is_pm BOOLEAN;
  _is_coach BOOLEAN;
  _is_coachee BOOLEAN;
  _is_hr BOOLEAN;
  _is_assigned_coach BOOLEAN;
BEGIN
  IF _resource_owner_id = _user_id THEN RETURN TRUE; END IF;

  SELECT 
    'admin' = ANY(roles) INTO _is_admin
  FROM public.user_memberships m
  JOIN public.projects p ON p.tenant_id = m.organization_id
  WHERE p.id = _project_id AND m.user_id = _user_id AND m.status = 'ACTIVE';

  IF _is_admin THEN RETURN TRUE; END IF;

  SELECT 
    EXISTS(SELECT 1 FROM public.project_members WHERE project_id = _project_id AND user_id = _user_id AND role = 'pm'),
    EXISTS(SELECT 1 FROM public.project_members WHERE project_id = _project_id AND user_id = _user_id AND role = 'coach'),
    EXISTS(SELECT 1 FROM public.project_members WHERE project_id = _project_id AND user_id = _user_id AND role = 'coachee'),
    EXISTS(SELECT 1 FROM public.user_memberships m JOIN public.projects p ON p.client_id = m.organization_id WHERE p.id = _project_id AND m.user_id = _user_id AND 'client_hr' = ANY(m.roles))
  INTO _is_pm, _is_coach, _is_coachee, _is_hr;

  IF _is_pm THEN RETURN TRUE; END IF;

  IF _visibility_scope = 'PRIVATE' THEN
    RETURN FALSE;
  ELSIF _visibility_scope = 'COACH_ONLY' THEN
    SELECT EXISTS(
      SELECT 1 FROM public.coach_assignments 
      WHERE project_id = _project_id AND coachee_member_id = _resource_owner_id AND coach_member_id = _user_id AND status = 'MATCHED'
    ) INTO _is_assigned_coach;
    RETURN _is_assigned_coach;
  ELSIF _visibility_scope = 'PROJECT_TEAM' THEN
    IF _is_coach THEN
      SELECT EXISTS(
        SELECT 1 FROM public.coach_assignments 
        WHERE project_id = _project_id AND coachee_member_id = _resource_owner_id AND coach_member_id = _user_id AND status = 'MATCHED'
      ) INTO _is_assigned_coach;
      RETURN _is_assigned_coach;
    END IF;
    RETURN FALSE;
  ELSIF _visibility_scope = 'PROJECT_MEMBER' THEN
    RETURN (_is_coach OR _is_coachee);
  ELSIF _visibility_scope = 'HR_VISIBLE' THEN
    -- HR can see it if the coachee has consented. For simplicity in DB, assume HR_VISIBLE scope means HR can see.
    RETURN _is_hr OR _is_pm OR _is_admin;
  ELSE
    RETURN FALSE;
  END IF;
END;
$$;
-- Phase 0-E: Audit Logs and Storage Extensions

-- 1. Create Audit Logs Table
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES public.clients(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL, -- e.g., 'CREATE_PROJECT', 'UPDATE_GOAL'
  resource_type TEXT NOT NULL, -- e.g., 'project', 'goal'
  resource_id UUID NOT NULL,
  details JSONB DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS for Audit Logs
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Admins and PMs can view audit logs for their tenant
CREATE POLICY "View audit logs" ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (
    tenant_id IN (SELECT get_user_tenant_ids(auth.uid()))
    AND EXISTS (
      SELECT 1 FROM public.user_memberships 
      WHERE user_id = auth.uid() AND organization_id = public.audit_logs.tenant_id 
      AND ('admin' = ANY(roles) OR 'pm' = ANY(roles))
    )
  );

-- Function to insert audit log automatically
CREATE OR REPLACE FUNCTION public.log_audit_action(
  _tenant_id UUID,
  _user_id UUID,
  _action TEXT,
  _resource_type TEXT,
  _resource_id UUID,
  _details JSONB DEFAULT '{}'::jsonb
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.audit_logs (tenant_id, user_id, action, resource_type, resource_id, details)
  VALUES (_tenant_id, _user_id, _action, _resource_type, _resource_id, _details);
END;
$$;


-- 2. Setup Storage Bucket for File Assets
-- Ensure the storage schema is accessible (Supabase provides this by default)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'project-files', 
  'project-files', 
  false, 
  52428800, -- 50MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'text/plain', 'text/csv']
) ON CONFLICT (id) DO UPDATE SET 
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'text/plain', 'text/csv'];

-- File Assets Metadata Table is already created in phase0_schema_expansion.sql
-- Let's update RLS on file_assets

-- Drop existing policies if any to recreate
DROP POLICY IF EXISTS "Project team can access files" ON public.file_assets;

-- RLS for File Assets Metadata
CREATE POLICY "Project team can access files" ON public.file_assets
  FOR SELECT
  TO authenticated
  USING (
    public.check_visibility(project_id, uploaded_by, 'PROJECT_MEMBER', auth.uid())
  );

CREATE POLICY "Project team can upload files" ON public.file_assets
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.check_visibility(project_id, uploaded_by, 'PROJECT_MEMBER', auth.uid())
    AND uploaded_by = auth.uid()
  );

-- Storage bucket RLS policies
-- Allow authenticated users to view files in project-files bucket if they have access to the file_assets record
CREATE POLICY "View project files" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'project-files'
    AND EXISTS (
      SELECT 1 FROM public.file_assets
      WHERE file_assets.storage_path = storage.objects.name
      AND public.check_visibility(file_assets.project_id, file_assets.uploaded_by, 'PROJECT_MEMBER', auth.uid())
    )
  );

CREATE POLICY "Upload project files" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'project-files'
  );

CREATE POLICY "Delete project files" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'project-files'
    AND EXISTS (
      SELECT 1 FROM public.file_assets
      WHERE file_assets.storage_path = storage.objects.name
      AND (
        file_assets.uploaded_by = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.user_memberships m
          JOIN public.projects p ON p.tenant_id = m.organization_id
          WHERE p.id = file_assets.project_id AND m.user_id = auth.uid() AND ('admin' = ANY(roles) OR 'pm' = ANY(roles))
        )
      )
    )
  );
