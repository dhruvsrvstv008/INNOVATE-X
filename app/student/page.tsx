import { StudentDashboard } from '@/components/student/StudentDashboard';
import {
  DEFAULT_DEADLINE_ISO,
  SAMPLE_ANNOUNCEMENTS,
  SAMPLE_NOTIFICATIONS,
  SAMPLE_STALLS,
  SAMPLE_SUBMISSIONS,
  SAMPLE_TEAM,
} from '@/lib/demo-data';
import {
  createServerSupabaseClient,
  getAuthenticatedProfile,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';
import type {
  Announcement,
  AppNotification,
  Profile,
  StallAllocation,
  Submission,
  Team,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function StudentPage() {
  if (!isSupabaseServerConfigured()) {
    const demoProfile: Profile = {
      id: 'demo-student-1',
      email: 'student@example.edu',
      full_name: 'Demo Student Innovator',
      role: 'student',
      college: 'Sample Engineering Institute',
      course: 'B.Tech Computer Science',
      year_of_study: '3rd Year',
      phone: '+91 90000 00001',
      bio: '',
      is_active: true,
      profile_completed: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    return (
      <StudentDashboard
        initialProfile={demoProfile}
        initialTeam={SAMPLE_TEAM}
        initialSubmissions={[SAMPLE_SUBMISSIONS[0]]}
        initialAnnouncements={SAMPLE_ANNOUNCEMENTS}
        initialNotifications={SAMPLE_NOTIFICATIONS}
        initialStall={SAMPLE_STALLS[0]}
        deadlineIso={DEFAULT_DEADLINE_ISO}
        maxTeamSize={4}
        maxFileSizeMb={25}
      />
    );
  }

  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return null; // Middleware redirects unauthenticated requests to /login
  }

  const supabase = await createServerSupabaseClient();

  const [
    { data: settings },
    { data: teamData },
    { data: subData },
    { data: annData },
    { data: notifData },
  ] = await Promise.all([
    supabase.from('platform_settings').select('key, value'),
    supabase.from('teams').select('*, members:team_members(*)').eq('leader_id', auth.userId).maybeSingle(),
    supabase.from('submissions').select('*, files:submission_files(*)').eq('submitted_by', auth.userId).order('updated_at', { ascending: false }),
    supabase.from('announcements').select('*').order('published_at', { ascending: false }).limit(10),
    supabase.from('notifications').select('*').eq('user_id', auth.userId).order('created_at', { ascending: false }).limit(20),
  ]);

  const settingsMap = new Map((settings ?? []).map((s) => [s.key, s.value]));
  const teamConfig = settingsMap.get('team_config') as { max_size?: number } | undefined;
  const subConfig = settingsMap.get('submission_config') as { deadline_iso?: string; max_file_size_mb?: number } | undefined;

  let stall: StallAllocation | null = null;
  if (teamData?.id) {
    const { data: stallData } = await supabase
      .from('stall_allocations')
      .select('*')
      .eq('team_id', teamData.id)
      .maybeSingle();
    stall = (stallData as StallAllocation) ?? null;
  }

  return (
    <StudentDashboard
      initialProfile={auth.profile}
      initialTeam={(teamData as Team) ?? null}
      initialSubmissions={(subData as Submission[]) ?? []}
      initialAnnouncements={(annData as Announcement[]) ?? []}
      initialNotifications={(notifData as AppNotification[]) ?? []}
      initialStall={stall}
      deadlineIso={subConfig?.deadline_iso ?? DEFAULT_DEADLINE_ISO}
      maxTeamSize={teamConfig?.max_size ?? 4}
      maxFileSizeMb={subConfig?.max_file_size_mb ?? 25}
    />
  );
}
