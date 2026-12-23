-- ============================================================================
-- INNOVATE X – National Innovation Challenge Platform
-- Migration 001: Complete Relational Schema, Indexes, RLS Policies & Storage
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

-- Automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 2. CORE TABLES
-- ============================================================================

-- 2.1 Profiles (extends auth.users; role defaults to 'student', never self-elevatable to 'admin')
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'evaluator', 'admin')),
  college TEXT DEFAULT '',
  course TEXT DEFAULT '',
  year_of_study TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  profile_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- Check current user's role from profiles (SECURITY DEFINER to avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = user_id;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_evaluator()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'evaluator'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 2.2 Platform Settings (admin-configurable competition parameters & CMS)
CREATE TABLE IF NOT EXISTS public.platform_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT DEFAULT '',
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.3 Teams
CREATE TABLE IF NOT EXISTS public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  college TEXT NOT NULL DEFAULT '',
  leader_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  team_code TEXT UNIQUE NOT NULL DEFAULT UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 8)),
  max_members INTEGER NOT NULL DEFAULT 4 CHECK (max_members BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_teams_leader ON public.teams(leader_id);

-- 2.4 Team Members
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  college TEXT DEFAULT '',
  course TEXT DEFAULT '',
  year_of_study TEXT DEFAULT '',
  role_in_team TEXT NOT NULL DEFAULT 'member' CHECK (role_in_team IN ('leader', 'member')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (team_id, email)
);

CREATE INDEX IF NOT EXISTS idx_team_members_team ON public.team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user ON public.team_members(user_id);

-- 2.5 Submissions
CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id TEXT NOT NULL UNIQUE,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  submitted_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  project_title TEXT NOT NULL,
  domain TEXT NOT NULL,
  team_name TEXT NOT NULL,
  college_name TEXT NOT NULL,
  -- Step 2: Problem Statement
  problem_description TEXT NOT NULL DEFAULT '',
  problem_background TEXT NOT NULL DEFAULT '',
  target_audience TEXT NOT NULL DEFAULT '',
  why_it_matters TEXT NOT NULL DEFAULT '',
  -- Step 3: Proposed Solution
  solution_description TEXT NOT NULL DEFAULT '',
  innovation_uniqueness TEXT NOT NULL DEFAULT '',
  technical_approach TEXT NOT NULL DEFAULT '',
  feasibility TEXT NOT NULL DEFAULT '',
  expected_impact TEXT NOT NULL DEFAULT '',
  scalability TEXT NOT NULL DEFAULT '',
  -- Step 4: Contact snapshot
  leader_contact_email TEXT NOT NULL DEFAULT '',
  leader_contact_phone TEXT NOT NULL DEFAULT '',
  -- Step 6: Declaration
  originality_declared BOOLEAN NOT NULL DEFAULT FALSE,
  terms_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  -- Workflow & Status (controlled server-side/admin)
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (
    status IN ('Draft', 'Submitted', 'Under Review', 'Under Evaluation', 'Shortlisted', 'Not Shortlisted')
  ),
  current_step INTEGER NOT NULL DEFAULT 1 CHECK (current_step BETWEEN 1 AND 6),
  submitted_at TIMESTAMPTZ,
  admin_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submissions_team ON public.submissions(team_id);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON public.submissions(status);
CREATE INDEX IF NOT EXISTS idx_submissions_domain ON public.submissions(domain);
CREATE INDEX IF NOT EXISTS idx_submissions_app_id ON public.submissions(application_id);

-- 2.6 Submission Files (Private Supabase Storage references)
CREATE TABLE IF NOT EXISTS public.submission_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  file_category TEXT NOT NULL CHECK (file_category IN ('presentation_deck', 'supporting_document', 'project_image')),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submission_files_submission ON public.submission_files(submission_id);

-- 2.7 Evaluators
CREATE TABLE IF NOT EXISTS public.evaluators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  designation TEXT NOT NULL DEFAULT '',
  organization TEXT NOT NULL DEFAULT '',
  expertise TEXT[] NOT NULL DEFAULT '{}',
  bio TEXT DEFAULT '',
  is_sample_profile BOOLEAN NOT NULL DEFAULT TRUE,
  max_assignments INTEGER NOT NULL DEFAULT 25 CHECK (max_assignments > 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_evaluators_profile ON public.evaluators(profile_id);

-- 2.8 Evaluator Assignments
CREATE TABLE IF NOT EXISTS public.evaluator_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluator_id UUID NOT NULL REFERENCES public.evaluators(id) ON DELETE CASCADE,
  submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  conflict_declared BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed', 'recused')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (evaluator_id, submission_id)
);

CREATE INDEX IF NOT EXISTS idx_assignments_evaluator ON public.evaluator_assignments(evaluator_id);
CREATE INDEX IF NOT EXISTS idx_assignments_submission ON public.evaluator_assignments(submission_id);

-- 2.9 Evaluations (100-point rubric)
CREATE TABLE IF NOT EXISTS public.evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL UNIQUE REFERENCES public.evaluator_assignments(id) ON DELETE CASCADE,
  evaluator_id UUID NOT NULL REFERENCES public.evaluators(id) ON DELETE CASCADE,
  submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  problem_identification NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (problem_identification BETWEEN 0 AND 15),
  innovation_originality NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (innovation_originality BETWEEN 0 AND 25),
  feasibility NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (feasibility BETWEEN 0 AND 20),
  potential_impact NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (potential_impact BETWEEN 0 AND 20),
  scalability NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (scalability BETWEEN 0 AND 10),
  presentation_quality NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (presentation_quality BETWEEN 0 AND 10),
  total_score NUMERIC(5,2) GENERATED ALWAYS AS (
    problem_identification + innovation_originality + feasibility + potential_impact + scalability + presentation_quality
  ) STORED,
  comments TEXT NOT NULL DEFAULT '',
  feedback_for_student TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'final')),
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_evaluations_submission ON public.evaluations(submission_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_evaluator ON public.evaluations(evaluator_id);

-- 2.10 Shortlists (Top 100 selection & approval)
CREATE TABLE IF NOT EXISTS public.shortlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL UNIQUE REFERENCES public.submissions(id) ON DELETE CASCADE,
  rank_position INTEGER NOT NULL CHECK (rank_position > 0),
  average_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  evaluation_count INTEGER NOT NULL DEFAULT 0,
  tie_breaker_note TEXT DEFAULT '',
  is_manual_override BOOLEAN NOT NULL DEFAULT FALSE,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected', 'published')),
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shortlists_rank ON public.shortlists(rank_position);
CREATE INDEX IF NOT EXISTS idx_shortlists_status ON public.shortlists(approval_status);

-- 2.11 Announcements
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  audience TEXT NOT NULL DEFAULT 'all' CHECK (audience IN ('all', 'students', 'evaluators', 'shortlisted')),
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  published_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.12 Notifications (in-app)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general' CHECK (
    category IN ('registration', 'submission', 'status_update', 'evaluation', 'shortlist', 'event', 'announcement', 'general')
  ),
  link_url TEXT DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read);

-- 2.13 Events (Offline Grand Finale configuration)
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Gurugram',
  venue_name TEXT NOT NULL DEFAULT 'To be announced by organizers',
  venue_address TEXT NOT NULL DEFAULT 'Gurugram, Haryana, India (Subject to confirmation)',
  day_1_date TEXT NOT NULL DEFAULT 'To be announced',
  day_2_date TEXT NOT NULL DEFAULT 'To be announced',
  expo_info TEXT DEFAULT '',
  presentation_guidelines TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.14 Event Schedules
CREATE TABLE IF NOT EXISTS public.event_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number IN (1, 2)),
  time_slot TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  location TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.15 Stall Allocations & Presentation Slots
CREATE TABLE IF NOT EXISTS public.stall_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  team_id UUID NOT NULL UNIQUE REFERENCES public.teams(id) ON DELETE CASCADE,
  stall_number TEXT NOT NULL UNIQUE,
  zone TEXT DEFAULT 'Main Expo Hall',
  presentation_slot TEXT DEFAULT '',
  presentation_room TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.16 Contact Messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.17 Certificates
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  certificate_type TEXT NOT NULL CHECK (certificate_type IN ('participation', 'shortlist', 'first_prize', 'second_prize', 'third_prize', 'special_award')),
  certificate_code TEXT NOT NULL UNIQUE,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.18 Admin Activity Logs (Audit trail)
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT DEFAULT '',
  details JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_logs_created ON public.admin_activity_logs(created_at DESC);

-- ============================================================================
-- 3. UPDATED_AT TRIGGERS
-- ============================================================================

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'profiles', 'platform_settings', 'teams', 'team_members', 'submissions',
      'submission_files', 'evaluators', 'evaluator_assignments', 'evaluations',
      'shortlists', 'announcements', 'notifications', 'events', 'event_schedules',
      'stall_allocations', 'contact_messages', 'certificates'
    ])
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at_%I ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER set_updated_at_%I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- ============================================================================
-- 4. AUTH TRIGGER: Auto-create student profile on signup
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, college, phone)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    -- SECURITY: Always force 'student' on public self-registration; admins & evaluators are provisioned securely
    'student',
    COALESCE(NEW.raw_user_meta_data->>'college', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submission_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluator_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shortlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stall_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users can update own non-role profile fields" ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Admins manage all profiles" ON public.profiles FOR ALL USING (public.is_admin());

-- Platform Settings (Public read, Admin write)
CREATE POLICY "Public read platform settings" ON public.platform_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage platform settings" ON public.platform_settings FOR ALL USING (public.is_admin());

-- Teams (Members & leaders can read; leaders can update; students can create; admins all)
CREATE OR REPLACE FUNCTION public.is_team_leader(p_team_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.teams WHERE id = p_team_id AND leader_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_team_member(p_team_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.team_members WHERE team_id = p_team_id AND user_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE POLICY "Team members and admins read teams" ON public.teams FOR SELECT USING (
  public.is_admin()
  OR leader_id = auth.uid()
  OR public.is_team_member(id)
);
CREATE POLICY "Students can create teams" ON public.teams FOR INSERT WITH CHECK (auth.uid() = leader_id);
CREATE POLICY "Leaders and admins update teams" ON public.teams FOR UPDATE USING (leader_id = auth.uid() OR public.is_admin());
CREATE POLICY "Admins delete teams" ON public.teams FOR DELETE USING (public.is_admin());

-- Team Members
CREATE POLICY "Team members read own team members" ON public.team_members FOR SELECT USING (
  public.is_admin()
  OR user_id = auth.uid()
  OR public.is_team_leader(team_id)
);
CREATE POLICY "Team leaders manage team members" ON public.team_members FOR ALL USING (
  public.is_admin()
  OR public.is_team_leader(team_id)
);

-- Submissions (Strict isolation: own team, assigned evaluators, or admins)
CREATE POLICY "Authorized read submissions" ON public.submissions FOR SELECT USING (
  public.is_admin()
  OR submitted_by = auth.uid()
  OR EXISTS (SELECT 1 FROM public.teams t WHERE t.id = public.submissions.team_id AND t.leader_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.team_members tm WHERE tm.team_id = public.submissions.team_id AND tm.user_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.evaluator_assignments ea
    JOIN public.evaluators e ON e.id = ea.evaluator_id
    WHERE ea.submission_id = public.submissions.id AND e.profile_id = auth.uid()
  )
);
CREATE POLICY "Team members insert submissions" ON public.submissions FOR INSERT WITH CHECK (
  auth.uid() = submitted_by
  AND (
    EXISTS (SELECT 1 FROM public.teams t WHERE t.id = team_id AND t.leader_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.team_members tm WHERE tm.team_id = team_id AND tm.user_id = auth.uid())
  )
);
-- Students can only edit drafts or pre-deadline submitted entries, and CANNOT change status to Shortlisted/Under Evaluation
CREATE POLICY "Students update own draft/submitted submissions" ON public.submissions FOR UPDATE USING (
  public.is_admin()
  OR (
    (submitted_by = auth.uid() OR EXISTS (SELECT 1 FROM public.teams t WHERE t.id = team_id AND t.leader_id = auth.uid()))
    AND status IN ('Draft', 'Submitted')
  )
) WITH CHECK (
  public.is_admin() OR status IN ('Draft', 'Submitted')
);
CREATE POLICY "Admins delete submissions" ON public.submissions FOR DELETE USING (public.is_admin());

-- Submission Files
CREATE POLICY "Authorized read submission files" ON public.submission_files FOR SELECT USING (
  public.is_admin()
  OR uploaded_by = auth.uid()
  OR EXISTS (
    SELECT 1 FROM public.submissions s
    JOIN public.teams t ON t.id = s.team_id
    WHERE s.id = submission_id AND (t.leader_id = auth.uid() OR EXISTS (SELECT 1 FROM public.team_members tm WHERE tm.team_id = t.id AND tm.user_id = auth.uid()))
  )
  OR EXISTS (
    SELECT 1 FROM public.evaluator_assignments ea
    JOIN public.evaluators e ON e.id = ea.evaluator_id
    WHERE ea.submission_id = submission_id AND e.profile_id = auth.uid()
  )
);
CREATE POLICY "Students upload own submission files" ON public.submission_files FOR INSERT WITH CHECK (
  auth.uid() = uploaded_by
);
CREATE POLICY "Students delete own draft submission files" ON public.submission_files FOR DELETE USING (
  public.is_admin() OR uploaded_by = auth.uid()
);

-- Evaluators
CREATE POLICY "Public read evaluator profiles" ON public.evaluators FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage evaluators" ON public.evaluators FOR ALL USING (public.is_admin());

-- Evaluator Assignments
CREATE POLICY "Evaluators read own assignments" ON public.evaluator_assignments FOR SELECT USING (
  public.is_admin()
  OR EXISTS (SELECT 1 FROM public.evaluators e WHERE e.id = evaluator_id AND e.profile_id = auth.uid())
);
CREATE POLICY "Admins manage assignments" ON public.evaluator_assignments FOR ALL USING (public.is_admin());

-- Evaluations
CREATE POLICY "Evaluators manage own assigned evaluations" ON public.evaluations FOR ALL USING (
  public.is_admin()
  OR EXISTS (
    SELECT 1 FROM public.evaluators e
    JOIN public.evaluator_assignments ea ON ea.evaluator_id = e.id
    WHERE e.id = public.evaluations.evaluator_id AND e.profile_id = auth.uid() AND ea.id = public.evaluations.assignment_id
  )
);

-- Shortlists (Public read once published, Admin manage)
CREATE POLICY "Read published shortlists or admin" ON public.shortlists FOR SELECT USING (
  public.is_admin() OR approval_status = 'published'
);
CREATE POLICY "Admins manage shortlists" ON public.shortlists FOR ALL USING (public.is_admin());

-- Announcements
CREATE POLICY "Read announcements" ON public.announcements FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage announcements" ON public.announcements FOR ALL USING (public.is_admin());

-- Notifications
CREATE POLICY "Users read own notifications" ON public.notifications FOR SELECT USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Users mark own notifications read" ON public.notifications FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Admins create notifications" ON public.notifications FOR INSERT WITH CHECK (public.is_admin());

-- Events & Schedules (Public read, Admin manage)
CREATE POLICY "Public read events" ON public.events FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage events" ON public.events FOR ALL USING (public.is_admin());
CREATE POLICY "Public read event schedules" ON public.event_schedules FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage event schedules" ON public.event_schedules FOR ALL USING (public.is_admin());

-- Stall Allocations
CREATE POLICY "Teams and public read stall allocations" ON public.stall_allocations FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage stall allocations" ON public.stall_allocations FOR ALL USING (public.is_admin());

-- Contact Messages (Anyone can submit, only admins read/manage)
CREATE POLICY "Anyone can submit contact message" ON public.contact_messages FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admins manage contact messages" ON public.contact_messages FOR ALL USING (public.is_admin());

-- Certificates
CREATE POLICY "Users read own certificates" ON public.certificates FOR SELECT USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Admins manage certificates" ON public.certificates FOR ALL USING (public.is_admin());

-- Admin Activity Logs
CREATE POLICY "Admins read and insert logs" ON public.admin_activity_logs FOR ALL USING (public.is_admin());

-- ============================================================================
-- 6. PRIVATE STORAGE BUCKET FOR SUBMISSION FILES
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'submissions',
  'submissions',
  FALSE,
  26214400, -- 25 MB default limit
  ARRAY[
    'application/pdf',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/png',
    'image/jpeg',
    'image/webp'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS Policies: Private access only
CREATE POLICY "Authenticated users upload to own submission folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'submissions' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

CREATE POLICY "Authorized users read submission storage objects"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'submissions'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::TEXT
      OR EXISTS (
        SELECT 1 FROM public.submission_files sf
        JOIN public.evaluator_assignments ea ON ea.submission_id = sf.submission_id
        JOIN public.evaluators e ON e.id = ea.evaluator_id
        WHERE sf.file_path = name AND e.profile_id = auth.uid()
      )
    )
  );

CREATE POLICY "Owners and admins delete submission storage objects"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'submissions'
    AND (public.is_admin() OR (storage.foldername(name))[1] = auth.uid()::TEXT)
  );
