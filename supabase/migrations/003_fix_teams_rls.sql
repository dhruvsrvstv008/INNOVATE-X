-- ============================================================================
-- INNOVATE X – Fix Infinite Recursion in teams / team_members RLS Policies
-- ============================================================================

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

-- Replace teams policies
DROP POLICY IF EXISTS "Team members and admins read teams" ON public.teams;
CREATE POLICY "Team members and admins read teams" ON public.teams FOR SELECT USING (
  public.is_admin()
  OR leader_id = auth.uid()
  OR public.is_team_member(id)
);

-- Replace team_members policies
DROP POLICY IF EXISTS "Team members read own team members" ON public.team_members;
CREATE POLICY "Team members read own team members" ON public.team_members FOR SELECT USING (
  public.is_admin()
  OR user_id = auth.uid()
  OR public.is_team_leader(team_id)
);

DROP POLICY IF EXISTS "Team leaders manage team members" ON public.team_members;
CREATE POLICY "Team leaders manage team members" ON public.team_members FOR ALL USING (
  public.is_admin()
  OR public.is_team_leader(team_id)
);

-- Ensure grants are present
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
