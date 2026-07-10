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
