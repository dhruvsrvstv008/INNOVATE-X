import { AdminDashboard } from '@/components/admin/AdminDashboard';
import {
  DEFAULT_DEADLINE_ISO,
  SAMPLE_ANNOUNCEMENTS,
  SAMPLE_EVALUATIONS,
  SAMPLE_EVALUATORS,
  SAMPLE_EVENT,
  SAMPLE_SHORTLIST,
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
  Evaluation,
  EvaluatorProfile,
  EventInfo,
  Profile,
  ShortlistEntry,
  StallAllocation,
  Submission,
  Team,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  if (!isSupabaseServerConfigured()) {
    const demoStudents: Profile[] = [
      {
        id: 'demo-student-1',
        email: 'leader@example.edu',
        full_name: 'Demo Team Leader',
        role: 'student',
        college: 'Sample Engineering Institute',
        course: 'B.Tech CSE',
        year_of_study: '3rd Year',
        phone: '+91 90000 00001',
        bio: '',
        is_active: true,
        profile_completed: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    return (
      <AdminDashboard
        initialStudents={demoStudents}
        initialTeams={[SAMPLE_TEAM]}
        initialSubmissions={SAMPLE_SUBMISSIONS}
        initialEvaluators={SAMPLE_EVALUATORS}
        initialEvaluations={SAMPLE_EVALUATIONS}
        initialShortlist={SAMPLE_SHORTLIST}
        initialEvent={SAMPLE_EVENT}
        initialStalls={SAMPLE_STALLS}
        initialAnnouncements={SAMPLE_ANNOUNCEMENTS}
        initialMaxTeamSize={4}
        initialDeadlineIso={DEFAULT_DEADLINE_ISO}
      />
    );
  }

  const auth = await getAuthenticatedProfile();
  if (!auth || auth.profile.role !== 'admin') return null;

  const supabase = await createServerSupabaseClient();
  const [
    { data: students },
    { data: teams },
    { data: submissions },
    { data: evaluators },
    { data: evaluations },
    { data: shortlist },
    { data: eventData },
    { data: stalls },
    { data: announcements },
    { data: settings },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('role', 'student').order('created_at', { ascending: false }),
    supabase.from('teams').select('*, members:team_members(*)').order('created_at', { ascending: false }),
    supabase.from('submissions').select('*, files:submission_files(*)').order('updated_at', { ascending: false }),
    supabase.from('evaluators').select('*').order('display_name', { ascending: true }),
    supabase.from('evaluations').select('*').order('updated_at', { ascending: false }),
    supabase.from('shortlists').select('*, submission:submissions(*)').order('rank_position', { ascending: true }),
    supabase.from('events').select('*').limit(1).maybeSingle(),
    supabase.from('stall_allocations').select('*'),
    supabase.from('announcements').select('*').order('published_at', { ascending: false }),
    supabase.from('platform_settings').select('key, value'),
  ]);

  const settingsMap = new Map((settings ?? []).map((s) => [s.key, s.value]));
  const teamCfg = settingsMap.get('team_config') as { max_size?: number } | undefined;
  const subCfg = settingsMap.get('submission_config') as { deadline_iso?: string } | undefined;

  return (
    <AdminDashboard
      initialStudents={(students as Profile[]) ?? []}
      initialTeams={(teams as Team[]) ?? []}
      initialSubmissions={(submissions as Submission[]) ?? []}
      initialEvaluators={(evaluators as EvaluatorProfile[]) ?? []}
      initialEvaluations={(evaluations as Evaluation[]) ?? []}
      initialShortlist={(shortlist as ShortlistEntry[]) ?? []}
      initialEvent={(eventData as EventInfo) ?? SAMPLE_EVENT}
      initialStalls={(stalls as StallAllocation[]) ?? []}
      initialAnnouncements={(announcements as Announcement[]) ?? []}
      initialMaxTeamSize={teamCfg?.max_size ?? 4}
      initialDeadlineIso={subCfg?.deadline_iso ?? DEFAULT_DEADLINE_ISO}
    />
  );
}
