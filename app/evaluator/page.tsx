import { EvaluatorDashboard } from '@/components/evaluator/EvaluatorDashboard';
import { SAMPLE_EVALUATIONS, SAMPLE_SUBMISSIONS } from '@/lib/demo-data';
import {
  createServerSupabaseClient,
  getAuthenticatedProfile,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';
import type { Evaluation, EvaluatorAssignment } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function EvaluatorPage() {
  if (!isSupabaseServerConfigured()) {
    const demoAssignments: EvaluatorAssignment[] = [
      {
        id: 'assign-1',
        evaluator_id: 'sample-eval-1',
        submission_id: SAMPLE_SUBMISSIONS[0].id,
        conflict_declared: false,
        status: 'completed',
        created_at: new Date().toISOString(),
        submission: SAMPLE_SUBMISSIONS[0],
      },
      {
        id: 'assign-2',
        evaluator_id: 'sample-eval-1',
        submission_id: SAMPLE_SUBMISSIONS[1].id,
        conflict_declared: false,
        status: 'assigned',
        created_at: new Date().toISOString(),
        submission: SAMPLE_SUBMISSIONS[1],
      },
    ];

    return (
      <EvaluatorDashboard
        evaluatorName="Aarav Mehta (Sample Profile)"
        evaluatorId="sample-eval-1"
        initialAssignments={demoAssignments}
        initialEvaluations={[SAMPLE_EVALUATIONS[0]]}
      />
    );
  }

  const auth = await getAuthenticatedProfile();
  if (!auth) return null;

  const supabase = await createServerSupabaseClient();
  const { data: evaluator } = await supabase
    .from('evaluators')
    .select('*')
    .eq('profile_id', auth.userId)
    .maybeSingle();

  if (!evaluator) {
    return (
      <EvaluatorDashboard
        evaluatorName={auth.profile.full_name || auth.profile.email}
        evaluatorId=""
        initialAssignments={[]}
        initialEvaluations={[]}
      />
    );
  }

  const [{ data: assignments }, { data: evaluations }] = await Promise.all([
    supabase
      .from('evaluator_assignments')
      .select('*, submission:submissions(*, files:submission_files(*))')
      .eq('evaluator_id', evaluator.id),
    supabase.from('evaluations').select('*').eq('evaluator_id', evaluator.id),
  ]);

  return (
    <EvaluatorDashboard
      evaluatorName={evaluator.display_name}
      evaluatorId={evaluator.id}
      initialAssignments={(assignments as EvaluatorAssignment[]) ?? []}
      initialEvaluations={(evaluations as Evaluation[]) ?? []}
    />
  );
}
