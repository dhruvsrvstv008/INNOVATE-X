import { NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
  isSupabaseServerConfigured,
  requireRole,
} from '@/lib/supabase/server';

interface AggregatedScore {
  submission_id: string;
  submitted_at: string | null;
  avg_total: number;
  avg_innovation: number;
  avg_feasibility: number;
  eval_count: number;
}

/**
 * POST /api/admin/shortlist
 * Actions:
 * - "generate": Computes average scores from final evaluations, applies transparent tie-breakers
 *   (1. average total_score DESC, 2. avg innovation_originality DESC, 3. avg feasibility DESC, 4. earlier submitted_at ASC),
 *   and populates top 100 into shortlists as 'pending' approval.
 * - "publish": Approves & publishes top 100 shortlist, updates submission statuses, and notifies teams.
 */
export async function POST(request: Request) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      { error: 'Supabase is not configured.' },
      { status: 503 }
    );
  }

  let auth;
  try {
    auth = await requireRole(['admin']);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'UNAUTHORIZED';
    return NextResponse.json(
      { error: msg },
      { status: msg === 'FORBIDDEN' ? 403 : 401 }
    );
  }

  const body = await request.json();
  const action = body?.action as 'generate' | 'publish' | undefined;
  const adminClient = createAdminSupabaseClient();

  if (action === 'generate') {
    const { data: submissions } = await adminClient
      .from('submissions')
      .select('id, submitted_at, status')
      .neq('status', 'Draft');

    const { data: evaluations } = await adminClient
      .from('evaluations')
      .select('*')
      .eq('status', 'final');

    const bySubmission = new Map<string, typeof evaluations>();
    for (const ev of evaluations ?? []) {
      const list = bySubmission.get(ev.submission_id) ?? [];
      list.push(ev);
      bySubmission.set(ev.submission_id, list);
    }

    const ranked: AggregatedScore[] = (submissions ?? [])
      .map((sub) => {
        const list = bySubmission.get(sub.id) ?? [];
        if (list.length === 0) return null;
        const avgTotal = list.reduce((acc, e) => acc + Number(e.total_score), 0) / list.length;
        const avgInnovation =
          list.reduce((acc, e) => acc + Number(e.innovation_originality), 0) / list.length;
        const avgFeasibility =
          list.reduce((acc, e) => acc + Number(e.feasibility), 0) / list.length;

        return {
          submission_id: sub.id,
          submitted_at: sub.submitted_at,
          avg_total: Number(avgTotal.toFixed(2)),
          avg_innovation: Number(avgInnovation.toFixed(2)),
          avg_feasibility: Number(avgFeasibility.toFixed(2)),
          eval_count: list.length,
        };
      })
      .filter((x): x is AggregatedScore => x !== null)
      .sort((a, b) => {
        if (b.avg_total !== a.avg_total) return b.avg_total - a.avg_total;
        if (b.avg_innovation !== a.avg_innovation) return b.avg_innovation - a.avg_innovation;
        if (b.avg_feasibility !== a.avg_feasibility) return b.avg_feasibility - a.avg_feasibility;
        return (a.submitted_at ?? '').localeCompare(b.submitted_at ?? '');
      })
      .slice(0, 100);

    await adminClient.from('shortlists').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    if (ranked.length > 0) {
      await adminClient.from('shortlists').insert(
        ranked.map((r, idx) => ({
          submission_id: r.submission_id,
          rank_position: idx + 1,
          average_score: r.avg_total,
          evaluation_count: r.eval_count,
          tie_breaker_note:
            idx > 0 && ranked[idx - 1].avg_total === r.avg_total
              ? 'Tie resolved by Innovation & Feasibility sub-scores'
              : '',
          approval_status: 'pending',
        }))
      );
    }

    await adminClient.from('admin_activity_logs').insert({
      admin_id: auth.userId,
      action: 'generate_shortlist',
      entity_type: 'shortlists',
      details: { count: ranked.length },
    });

    return NextResponse.json({ ok: true, count: ranked.length });
  }

  if (action === 'publish') {
    const now = new Date().toISOString();
    const { data: shortlisted } = await adminClient
      .from('shortlists')
      .select('submission_id, submissions!inner(id, submitted_by, project_title, application_id)')
      .in('approval_status', ['pending', 'approved']);

    const ids = (shortlisted ?? []).map((s) => s.submission_id);

    if (ids.length > 0) {
      await adminClient
        .from('shortlists')
        .update({ approval_status: 'published', approved_by: auth.userId, published_at: now })
        .in('submission_id', ids);

      await adminClient
        .from('submissions')
        .update({ status: 'Shortlisted' })
        .in('id', ids);

      const notifications = (shortlisted ?? []).map((s) => {
        const sub = s.submissions as unknown as {
          submitted_by: string;
          project_title: string;
          application_id: string;
        };
        return {
          user_id: sub.submitted_by,
          title: 'Congratulations! Shortlisted for Stage 2',
          message: `Your project "${sub.project_title}" (${sub.application_id}) has been shortlisted for the INNOVATE X Grand Finale in Gurugram.`,
          category: 'shortlist',
          link_url: '/student',
        };
      });

      await adminClient.from('notifications').insert(notifications);
    }

    await adminClient.from('admin_activity_logs').insert({
      admin_id: auth.userId,
      action: 'publish_shortlist',
      entity_type: 'shortlists',
      details: { published_count: ids.length },
    });

    return NextResponse.json({ ok: true, published_count: ids.length });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
