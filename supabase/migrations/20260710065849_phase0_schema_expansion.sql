-- 1. clients 테이블 확장 (organizations 대체)
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS domains TEXT[];
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS timezone TEXT DEFAULT 'Asia/Seoul';
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS privacy_policy JSONB DEFAULT '{}';
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS aggregate_threshold INT DEFAULT 5;
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'ACTIVE';
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS tenant_id UUID;
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- 2. profiles 확장
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS account_status TEXT DEFAULT 'ACTIVE';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS locale TEXT DEFAULT 'ko-KR';

-- 3. project_status ENUM 확장
-- PostgreSQL에서 ENUM 값을 추가하려면 아래와 같이 합니다.
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'SETUP';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'READY';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'PAUSED';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'REVIEWING';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'CANCELLED';

-- 4. goal_status ENUM 확장
ALTER TYPE public.goal_status ADD VALUE IF NOT EXISTS 'SUBMITTED';
ALTER TYPE public.goal_status ADD VALUE IF NOT EXISTS 'REVISION_REQUESTED';
ALTER TYPE public.goal_status ADD VALUE IF NOT EXISTS 'COACH_APPROVED';
ALTER TYPE public.goal_status ADD VALUE IF NOT EXISTS 'CHANGE_REQUESTED';

-- 5. behavior_indicators 전용 테이블
CREATE TABLE IF NOT EXISTS public.behavior_indicators (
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

-- 6. coach_assignments 전용 테이블
CREATE TABLE IF NOT EXISTS public.coach_assignments (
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

-- 7. coaching_logs 전용 테이블
CREATE TABLE IF NOT EXISTS public.coaching_logs (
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

-- 8. boosters 테이블
CREATE TABLE IF NOT EXISTS public.boosters (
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

-- 9. booster_responses 테이블
CREATE TABLE IF NOT EXISTS public.booster_responses (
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

-- 10. result_reviews 테이블
CREATE TABLE IF NOT EXISTS public.result_reviews (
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

-- 11. file_assets 테이블
CREATE TABLE IF NOT EXISTS public.file_assets (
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

-- 12. notifications 테이블
CREATE TABLE IF NOT EXISTS public.notifications (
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

-- 13. audit_logs 테이블
CREATE TABLE IF NOT EXISTS public.audit_logs (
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

-- RLS Policies Setup (간략화된 권한 부여)
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
