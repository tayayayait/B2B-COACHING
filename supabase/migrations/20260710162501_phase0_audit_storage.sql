-- Phase 0-E: Audit Logs and Storage Extensions

-- 1. Create Audit Logs Table
DROP TABLE IF EXISTS public.audit_logs;
CREATE TABLE public.audit_logs (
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
    public.check_visibility(owner_id, owner_id, 'PROJECT_MEMBER', auth.uid())
  );

CREATE POLICY "Project team can upload files" ON public.file_assets
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.check_visibility(owner_id, owner_id, 'PROJECT_MEMBER', auth.uid())
    AND owner_id = auth.uid()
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
      WHERE file_assets.storage_key = storage.objects.name
      AND public.check_visibility(file_assets.owner_id, file_assets.owner_id, 'PROJECT_MEMBER', auth.uid())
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
      WHERE file_assets.storage_key = storage.objects.name
      AND (
        file_assets.owner_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.user_memberships m
          JOIN public.projects p ON p.tenant_id = m.organization_id
          WHERE p.id = file_assets.owner_id AND m.user_id = auth.uid() AND ('admin' = ANY(roles) OR 'pm' = ANY(roles))
        )
      )
    )
  );
