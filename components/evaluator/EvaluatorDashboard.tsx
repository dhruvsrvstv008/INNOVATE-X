'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  History,
  LayoutDashboard,
  Lock,
  Save,
  Send,
} from 'lucide-react';
import { PortalShell, type NavTab } from '@/components/PortalShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { EVALUATION_RUBRIC, type Evaluation, type EvaluatorAssignment, type Submission } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

type RubricScores = {
  problem_identification: number;
  innovation_originality: number;
  feasibility: number;
  potential_impact: number;
  scalability: number;
  presentation_quality: number;
  comments: string;
  feedback_for_student: string;
};

export function EvaluatorDashboard({
  evaluatorName,
  evaluatorId,
  initialAssignments,
  initialEvaluations,
}: {
  evaluatorName: string;
  evaluatorId: string;
  initialAssignments: EvaluatorAssignment[];
  initialEvaluations: Evaluation[];
}) {
  const supabaseReady = isSupabaseConfigured();
  const [activeTab, setActiveTab] = useState('assigned');
  const [assignments, setAssignments] = useState<EvaluatorAssignment[]>(initialAssignments);
  const [evaluations, setEvaluations] = useState<Evaluation[]>(initialEvaluations);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(
    initialAssignments[0]?.id ?? ''
  );
  const [reviewTab, setReviewTab] = useState<'problem' | 'solution' | 'team' | 'docs'>('problem');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const selectedAssignment = assignments.find((a) => a.id === selectedAssignmentId) ?? null;
  const existingEval = evaluations.find((e) => e.assignment_id === selectedAssignmentId) ?? null;
  const isFinalized = existingEval?.status === 'final';

  const [scores, setScores] = useState<RubricScores>({
    problem_identification: existingEval?.problem_identification ?? 10,
    innovation_originality: existingEval?.innovation_originality ?? 18,
    feasibility: existingEval?.feasibility ?? 14,
    potential_impact: existingEval?.potential_impact ?? 14,
    scalability: existingEval?.scalability ?? 7,
    presentation_quality: existingEval?.presentation_quality ?? 7,
    comments: existingEval?.comments ?? '',
    feedback_for_student: existingEval?.feedback_for_student ?? '',
  });

  function selectAssignment(a: EvaluatorAssignment) {
    setSelectedAssignmentId(a.id);
    const ev = evaluations.find((e) => e.assignment_id === a.id);
    setScores({
      problem_identification: ev?.problem_identification ?? 10,
      innovation_originality: ev?.innovation_originality ?? 18,
      feasibility: ev?.feasibility ?? 14,
      potential_impact: ev?.potential_impact ?? 14,
      scalability: ev?.scalability ?? 7,
      presentation_quality: ev?.presentation_quality ?? 7,
      comments: ev?.comments ?? '',
      feedback_for_student: ev?.feedback_for_student ?? '',
    });
    setActiveTab('evaluate');
  }

  const totalScore =
    Number(scores.problem_identification) +
    Number(scores.innovation_originality) +
    Number(scores.feasibility) +
    Number(scores.potential_impact) +
    Number(scores.scalability) +
    Number(scores.presentation_quality);

  const completedCount = evaluations.filter((e) => e.status === 'final').length;
  const pendingCount = Math.max(0, assignments.length - completedCount);

  const tabs: NavTab[] = [
    { id: 'assigned', label: 'Assigned Submissions', icon: <LayoutDashboard className="h-4 w-4" />, badge: assignments.length },
    { id: 'evaluate', label: 'Evaluation Workspace', icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: 'history', label: 'Evaluation History', icon: <History className="h-4 w-4" />, badge: completedCount },
  ];

  async function saveEvaluation(status: 'draft' | 'final') {
    if (!selectedAssignment || isFinalized) return;
    setToast(null);

    if (status === 'final' && scores.comments.trim().length < 10) {
      setToast('Please provide evaluator comments (at least 10 characters) before final submission.');
      setConfirmOpen(false);
      return;
    }

    const now = new Date().toISOString();
    const record: Evaluation = {
      id: existingEval?.id ?? `eval-${selectedAssignment.id}`,
      assignment_id: selectedAssignment.id,
      evaluator_id: evaluatorId,
      submission_id: selectedAssignment.submission_id,
      ...scores,
      total_score: totalScore,
      status,
      submitted_at: status === 'final' ? now : existingEval?.submitted_at ?? null,
      updated_at: now,
    };

    if (!supabaseReady) {
      setEvaluations((prev) => {
        const exists = prev.some((e) => e.assignment_id === record.assignment_id);
        return exists ? prev.map((e) => (e.assignment_id === record.assignment_id ? record : e)) : [record, ...prev];
      });
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === selectedAssignment.id
            ? { ...a, status: status === 'final' ? 'completed' : 'in_progress' }
            : a
        )
      );
      setConfirmOpen(false);
      setToast(status === 'final' ? 'Final evaluation submitted.' : 'Evaluation draft saved.');
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from('evaluations')
      .upsert(
        {
          assignment_id: selectedAssignment.id,
          evaluator_id: evaluatorId,
          submission_id: selectedAssignment.submission_id,
          problem_identification: scores.problem_identification,
          innovation_originality: scores.innovation_originality,
          feasibility: scores.feasibility,
          potential_impact: scores.potential_impact,
          scalability: scores.scalability,
          presentation_quality: scores.presentation_quality,
          comments: scores.comments,
          feedback_for_student: scores.feedback_for_student,
          status,
          submitted_at: status === 'final' ? now : null,
        },
        { onConflict: 'assignment_id' }
      )
      .select('*')
      .single();

    if (error || !data) {
      setToast(error?.message ?? 'Failed to save evaluation.');
      setConfirmOpen(false);
      return;
    }

    await supabase
      .from('evaluator_assignments')
      .update({ status: status === 'final' ? 'completed' : 'in_progress' })
      .eq('id', selectedAssignment.id);

    setEvaluations((prev) => {
      const exists = prev.some((e) => e.assignment_id === selectedAssignment.id);
      return exists
        ? prev.map((e) => (e.assignment_id === selectedAssignment.id ? (data as Evaluation) : e))
        : [data as Evaluation, ...prev];
    });
    setConfirmOpen(false);
    setToast(status === 'final' ? 'Final evaluation recorded.' : 'Draft saved.');
  }

  async function handleDownloadFile(fileId: string) {
    if (!supabaseReady) {
      setToast('File download requires live Supabase Storage credentials.');
      return;
    }
    const res = await fetch(`/api/submissions/files?fileId=${encodeURIComponent(fileId)}`);
    const data = await res.json();
    if (res.ok && data.signedUrl) {
      window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
    } else {
      setToast(data.error ?? 'Unable to access file.');
    }
  }

  return (
    <PortalShell
      role="evaluator"
      title={`Evaluator Portal — ${evaluatorName}`}
      subtitle="Review only your assigned submissions and score them against the 100-point rubric."
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {toast && (
        <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Summary metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-5">
          <div className="text-xs text-[#9A9AA6]">Assigned Submissions</div>
          <div className="mt-1 font-display text-2xl font-bold text-white">{assignments.length}</div>
        </div>
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-5">
          <div className="text-xs text-[#9A9AA6]">Completed Final Evaluations</div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-400">{completedCount}</div>
        </div>
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-5">
          <div className="text-xs text-[#9A9AA6]">Pending Review</div>
          <div className="mt-1 font-display text-2xl font-bold text-amber-300">{pendingCount}</div>
        </div>
      </div>

      {activeTab === 'assigned' && (
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
          <h2 className="font-display text-xl font-bold text-white mb-4">Your Assigned Projects</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#25252B] text-[#9A9AA6]">
                  <th className="py-3 pr-4">Application ID</th>
                  <th className="py-3 pr-4">Project Title</th>
                  <th className="py-3 pr-4">Domain</th>
                  <th className="py-3 pr-4">Assignment Status</th>
                  <th className="py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((a) => {
                  const sub = a.submission as Submission | undefined;
                  return (
                    <tr key={a.id} className="border-b border-[#25252B]/60 text-neutral-200">
                      <td className="py-3.5 pr-4 font-mono text-[#FF2A42]">{sub?.application_id ?? 'N/A'}</td>
                      <td className="py-3.5 pr-4 font-medium">{sub?.project_title ?? 'Untitled'}</td>
                      <td className="py-3.5 pr-4">{sub?.domain ?? '-'}</td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="py-3.5">
                        <button
                          type="button"
                          onClick={() => selectAssignment(a)}
                          className="rounded-lg bg-[#FF2A42]/15 px-3 py-1.5 text-xs font-semibold text-[#FF2A42] hover:bg-[#FF2A42]/25"
                        >
                          {a.status === 'completed' ? 'View Score' : 'Evaluate'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {assignments.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#9A9AA6]">
                      No submissions assigned yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'evaluate' && selectedAssignment?.submission && (
        <div className="space-y-6">
          {/* Submission Details */}
          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#25252B] pb-4">
              <div>
                <div className="text-xs font-mono text-[#FF2A42]">
                  {selectedAssignment.submission.application_id} · {selectedAssignment.submission.domain}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-white">
                  {selectedAssignment.submission.project_title}
                </h2>
                <div className="text-xs text-[#9A9AA6]">
                  Team: {selectedAssignment.submission.team_name} ({selectedAssignment.submission.college_name})
                </div>
              </div>
              {isFinalized && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <Lock className="h-3.5 w-3.5" /> Finalized
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-5 border-b border-[#25252B] text-xs font-medium">
              {[
                { id: 'problem', label: 'Problem Statement' },
                { id: 'solution', label: 'Proposed Solution' },
                { id: 'team', label: 'Team Details' },
                { id: 'docs', label: 'Documents (PDF/Deck)' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setReviewTab(t.id as 'problem' | 'solution' | 'team' | 'docs')}
                  className={`pb-2.5 border-b-2 transition ${
                    reviewTab === t.id
                      ? 'border-[#FF2A42] text-white'
                      : 'border-transparent text-[#9A9AA6] hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {reviewTab === 'problem' && (
              <div className="space-y-4 text-xs leading-relaxed">
                <div className="rounded-xl border border-[#25252B] bg-[#08080A] p-4">
                  <div className="font-semibold text-white mb-1">Problem Statement</div>
                  <p className="text-neutral-300">{selectedAssignment.submission.problem_description}</p>
                </div>
                <div className="rounded-xl border border-[#25252B] bg-[#08080A] p-4">
                  <div className="font-semibold text-white mb-1">Background &amp; Why It Matters</div>
                  <p className="text-neutral-300">
                    {selectedAssignment.submission.problem_background} {selectedAssignment.submission.why_it_matters}
                  </p>
                </div>
              </div>
            )}

            {reviewTab === 'solution' && (
              <div className="space-y-4 text-xs leading-relaxed">
                <div className="rounded-xl border border-[#25252B] bg-[#08080A] p-4">
                  <div className="font-semibold text-white mb-1">Proposed Solution</div>
                  <p className="text-neutral-300">{selectedAssignment.submission.solution_description}</p>
                </div>
                <div className="rounded-xl border border-[#25252B] bg-[#08080A] p-4">
                  <div className="font-semibold text-white mb-1">Technical Approach &amp; Feasibility</div>
                  <p className="text-neutral-300">
                    {selectedAssignment.submission.technical_approach} — {selectedAssignment.submission.feasibility}
                  </p>
                </div>
                <div className="rounded-xl border border-[#25252B] bg-[#08080A] p-4">
                  <div className="font-semibold text-white mb-1">Impact &amp; Scalability</div>
                  <p className="text-neutral-300">
                    {selectedAssignment.submission.expected_impact} — {selectedAssignment.submission.scalability}
                  </p>
                </div>
              </div>
            )}

            {reviewTab === 'team' && (
              <div className="rounded-xl border border-[#25252B] bg-[#08080A] p-4 text-xs space-y-2 text-neutral-300">
                <div><strong className="text-white">Team Name:</strong> {selectedAssignment.submission.team_name}</div>
                <div><strong className="text-white">College:</strong> {selectedAssignment.submission.college_name}</div>
                <div><strong className="text-white">Target Audience:</strong> {selectedAssignment.submission.target_audience}</div>
              </div>
            )}

            {reviewTab === 'docs' && (
              <div>
                {(selectedAssignment.submission.files?.length ?? 0) > 0 ? (
                  <div className="flex flex-col gap-2">
                    {selectedAssignment.submission.files?.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => handleDownloadFile(f.id)}
                        className="flex items-center justify-between rounded-xl border border-[#25252B] bg-[#08080A] px-4 py-3 text-xs text-neutral-200 hover:border-[#FF2A42]"
                      >
                        <span className="flex items-center gap-2.5">
                          <FileText className="h-4 w-4 text-[#FF2A42]" />
                          <span>{f.file_name}</span>
                        </span>
                        <Download className="h-4 w-4 text-[#9A9AA6]" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#9A9AA6]">No presentation deck attached.</p>
                )}
              </div>
            )}
          </div>

          {/* 100-Point Rubric Form */}
          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">100-Point Evaluation Rubric</h3>
              <div className="rounded-xl border border-[#FF2A42]/50 bg-[#1A0B0E] px-4 py-2 text-sm font-bold text-white shadow-red-glow">
                TOTAL SCORE: {totalScore} / 100
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {EVALUATION_RUBRIC.map((criterion) => {
                const val = scores[criterion.key];
                return (
                  <div key={criterion.key} className="rounded-xl border border-[#25252B] bg-[#08080A] p-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-white">
                      <span>{criterion.label}</span>
                      <span className="text-[#FF2A42]">
                        {val} / {criterion.max} pts
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#9A9AA6]">{criterion.description}</p>
                    <input
                      disabled={isFinalized}
                      type="range"
                      min={0}
                      max={criterion.max}
                      step={1}
                      value={val}
                      onChange={(e) =>
                        setScores((prev) => ({
                          ...prev,
                          [criterion.key]: Number(e.target.value),
                        }))
                      }
                      className="mt-3 w-full ix-slider"
                    />
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                  Evaluator Comments (Internal &amp; Audit) *
                </label>
                <textarea
                  disabled={isFinalized}
                  rows={3}
                  value={scores.comments}
                  onChange={(e) => setScores({ ...scores, comments: e.target.value })}
                  placeholder="Provide structured justification for your scores..."
                  className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                  Constructive Feedback for Student Team (Optional)
                </label>
                <textarea
                  disabled={isFinalized}
                  rows={3}
                  value={scores.feedback_for_student}
                  onChange={(e) => setScores({ ...scores, feedback_for_student: e.target.value })}
                  placeholder="Actionable suggestions if released to the team..."
                  className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            {!isFinalized && (
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => saveEvaluation('draft')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#25252B] px-4 py-2.5 text-xs font-semibold text-neutral-200 hover:bg-[#17171B]"
                >
                  <Save className="h-3.5 w-3.5" /> Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  <Send className="h-3.5 w-3.5" /> Submit Final Evaluation
                </button>
              </div>
            )}
          </div>

          <ConfirmDialog
            open={confirmOpen}
            title="Submit Final Evaluation?"
            description={`Submit final score of ${totalScore}/100 for ${selectedAssignment.submission.application_id}? Final evaluations are locked and cannot be duplicated.`}
            confirmLabel="Submit Final Score"
            onConfirm={() => saveEvaluation('final')}
            onCancel={() => setConfirmOpen(false)}
          />
        </div>
      )}

      {activeTab === 'history' && (
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
          <h2 className="font-display text-xl font-bold text-white mb-4">Evaluation History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#25252B] text-[#9A9AA6]">
                  <th className="py-3 pr-4">Submission ID</th>
                  <th className="py-3 pr-4">Total Score</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Submitted At</th>
                </tr>
              </thead>
              <tbody>
                {evaluations.map((ev) => (
                  <tr key={ev.id} className="border-b border-[#25252B]/60 text-neutral-200">
                    <td className="py-3.5 pr-4 font-mono">{ev.submission_id}</td>
                    <td className="py-3.5 pr-4 font-bold text-white">{ev.total_score} / 100</td>
                    <td className="py-3.5 pr-4"><StatusBadge status={ev.status} /></td>
                    <td className="py-3.5 text-[#9A9AA6]">{formatDateTime(ev.submitted_at ?? ev.updated_at)}</td>
                  </tr>
                ))}
                {evaluations.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#9A9AA6]">
                      No evaluations recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
