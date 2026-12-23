'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Save,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { INNOVATION_DOMAINS, type Submission, type SubmissionFile, type Team } from '@/lib/types';
import { formatBytes } from '@/lib/utils';

const STEPS = [
  'Basic Info',
  'Problem Statement',
  'Proposed Solution',
  'Team Details',
  'Documents',
  'Declaration',
];

const ALLOWED_DECK_TYPES = [
  'application/pdf',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];

export function SubmissionWizard({
  userId,
  team,
  existingSubmission,
  maxFileSizeMb = 25,
  isPastDeadline = false,
  onSaved,
  onGoToTeam,
  onGoToTracking,
}: {
  userId: string;
  team: Team | null;
  existingSubmission?: Submission | null;
  maxFileSizeMb?: number;
  deadlineIso: string;
  isPastDeadline?: boolean;
  onSaved: (sub: Submission) => void;
  onGoToTeam?: () => void;
  onGoToTracking?: () => void;
}) {
  const supabaseReady = isSupabaseConfigured();
  const isLocked =
    isPastDeadline ||
    (existingSubmission
      ? !['Draft', 'Submitted'].includes(existingSubmission.status)
      : false);

  const [step, setStep] = useState<number>(existingSubmission?.current_step ?? 1);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    applicationId: string;
    submittedAt: string;
  } | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [form, setForm] = useState({
    project_title: existingSubmission?.project_title ?? '',
    domain: existingSubmission?.domain ?? INNOVATION_DOMAINS[0],
    team_name: existingSubmission?.team_name ?? team?.name ?? '',
    college_name: existingSubmission?.college_name ?? team?.college ?? '',
    problem_description: existingSubmission?.problem_description ?? '',
    problem_background: existingSubmission?.problem_background ?? '',
    target_audience: existingSubmission?.target_audience ?? '',
    why_it_matters: existingSubmission?.why_it_matters ?? '',
    solution_description: existingSubmission?.solution_description ?? '',
    innovation_uniqueness: existingSubmission?.innovation_uniqueness ?? '',
    technical_approach: existingSubmission?.technical_approach ?? '',
    feasibility: existingSubmission?.feasibility ?? '',
    expected_impact: existingSubmission?.expected_impact ?? '',
    scalability: existingSubmission?.scalability ?? '',
    leader_contact_email: existingSubmission?.leader_contact_email ?? team?.members?.[0]?.email ?? '',
    leader_contact_phone: existingSubmission?.leader_contact_phone ?? team?.members?.[0]?.phone ?? '',
    originality_declared: existingSubmission?.originality_declared ?? false,
    terms_accepted: existingSubmission?.terms_accepted ?? false,
  });

  const [files, setFiles] = useState<SubmissionFile[]>(existingSubmission?.files ?? []);

  useEffect(() => {
    const key = `innovatex_draft_${userId}`;
    try {
      localStorage.setItem(key, JSON.stringify({ step, form }));
    } catch {
      // Ignore storage quota errors
    }
  }, [step, form, userId]);

  function updateField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleFileSelect(
    e: React.ChangeEvent<HTMLInputElement>,
    category: SubmissionFile['file_category']
  ) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFeedback(null);

    const maxBytes = maxFileSizeMb * 1024 * 1024;
    if (selected.size > maxBytes) {
      setFeedback({ type: 'err', text: `File exceeds the ${maxFileSizeMb} MB limit.` });
      return;
    }

    if (
      category === 'presentation_deck' &&
      !ALLOWED_DECK_TYPES.includes(selected.type) &&
      !/\.(pdf|ppt|pptx)$/i.test(selected.name)
    ) {
      setFeedback({ type: 'err', text: 'Presentation deck must be PDF, PPT, or PPTX.' });
      return;
    }

    setUploadProgress(25);

    if (!supabaseReady) {
      setTimeout(() => {
        setUploadProgress(100);
        const demoFile: SubmissionFile = {
          id: `file-${Date.now()}`,
          submission_id: existingSubmission?.id ?? 'demo-draft',
          uploaded_by: userId,
          file_category: category,
          file_name: selected.name,
          file_path: `demo/${selected.name}`,
          mime_type: selected.type || 'application/pdf',
          file_size_bytes: selected.size,
          created_at: new Date().toISOString(),
        };
        setFiles((prev) =>
          category === 'presentation_deck'
            ? [demoFile, ...prev.filter((f) => f.file_category !== 'presentation_deck')]
            : [demoFile, ...prev]
        );
        setTimeout(() => setUploadProgress(null), 400);
      }, 300);
      return;
    }

    try {
      const supabase = createClient();
      const safeName = selected.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${userId}/${Date.now()}_${safeName}`;
      setUploadProgress(60);

      const { error: uploadErr } = await supabase.storage
        .from('submissions')
        .upload(path, selected, { upsert: true });

      if (uploadErr) {
        setFeedback({ type: 'err', text: uploadErr.message });
        setUploadProgress(null);
        return;
      }

      setUploadProgress(100);
      const uploadedRecord: SubmissionFile = {
        id: `temp-${Date.now()}`,
        submission_id: existingSubmission?.id ?? '',
        uploaded_by: userId,
        file_category: category,
        file_name: selected.name,
        file_path: path,
        mime_type: selected.type || 'application/octet-stream',
        file_size_bytes: selected.size,
        created_at: new Date().toISOString(),
      };
      setFiles((prev) => [...prev, uploadedRecord]);
      setTimeout(() => setUploadProgress(null), 400);
    } catch {
      setFeedback({ type: 'err', text: 'Failed to upload file.' });
      setUploadProgress(null);
    }
  }

  async function persistSubmission(targetStatus: 'Draft' | 'Submitted') {
    setFeedback(null);

    if (targetStatus === 'Submitted') {
      if (!form.project_title.trim() || !form.problem_description.trim() || !form.solution_description.trim()) {
        setFeedback({ type: 'err', text: 'Please complete Project Title, Problem Statement, and Proposed Solution.' });
        return;
      }
      if (!form.originality_declared || !form.terms_accepted) {
        setFeedback({ type: 'err', text: 'Please accept the originality declaration and terms.' });
        return;
      }
    } else if (!form.project_title.trim()) {
      setFeedback({ type: 'err', text: 'Enter at least a Project Title before saving a draft.' });
      return;
    }

    setSaving(true);
    const appId =
      existingSubmission?.application_id ??
      `IX-2027-${String(Math.floor(100 + Math.random() * 900))}`;
    const now = new Date().toISOString();

    if (!supabaseReady) {
      const saved: Submission = {
        id: existingSubmission?.id ?? `demo-sub-${Date.now()}`,
        application_id: appId,
        team_id: team?.id ?? 'demo-team-1',
        submitted_by: userId,
        ...form,
        status: targetStatus,
        current_step: step,
        submitted_at: targetStatus === 'Submitted' ? now : existingSubmission?.submitted_at ?? null,
        admin_notes: existingSubmission?.admin_notes ?? '',
        created_at: existingSubmission?.created_at ?? now,
        updated_at: now,
        files,
      };
      setSaving(false);
      setConfirmOpen(false);
      if (targetStatus === 'Submitted') {
        setSubmittedReceipt({ applicationId: appId, submittedAt: now });
      }
      setFeedback({
        type: 'ok',
        text:
          targetStatus === 'Submitted'
            ? `Application ${appId} submitted in Demo Mode!`
            : `Draft ${appId} saved locally.`,
      });
      onSaved(saved);
      return;
    }

    try {
      const supabase = createClient();
      const payload = {
        application_id: appId,
        team_id: team?.id,
        submitted_by: userId,
        ...form,
        status: targetStatus,
        current_step: step,
        submitted_at: targetStatus === 'Submitted' ? now : existingSubmission?.submitted_at ?? null,
      };

      const { data: upserted, error } = existingSubmission?.id
        ? await supabase
            .from('submissions')
            .update(payload)
            .eq('id', existingSubmission.id)
            .select('*')
            .single()
        : await supabase.from('submissions').insert(payload).select('*').single();

      if (error || !upserted) {
        setFeedback({ type: 'err', text: error?.message ?? 'Failed to save submission.' });
        setSaving(false);
        return;
      }

      const newFiles = files.filter((f) => f.id.startsWith('temp-'));
      if (newFiles.length > 0) {
        await supabase.from('submission_files').insert(
          newFiles.map((f) => ({
            submission_id: upserted.id,
            uploaded_by: userId,
            file_category: f.file_category,
            file_name: f.file_name,
            file_path: f.file_path,
            mime_type: f.mime_type,
            file_size_bytes: f.file_size_bytes,
          }))
        );
      }

      setSaving(false);
      setConfirmOpen(false);
      if (targetStatus === 'Submitted') {
        setSubmittedReceipt({
          applicationId: upserted.application_id,
          submittedAt: upserted.submitted_at ?? now,
        });
      }
      setFeedback({
        type: 'ok',
        text:
          targetStatus === 'Submitted'
            ? `Application ${upserted.application_id} submitted successfully!`
            : `Draft ${upserted.application_id} saved.`,
      });
      onSaved({ ...(upserted as Submission), files });
    } catch {
      setFeedback({ type: 'err', text: 'Unexpected error saving submission.' });
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-5 sm:p-7 space-y-6">
      {/* 6-Step Circular Progress Stepper */}
      <div>
        <div className="flex items-center justify-between text-xs text-[#9A9AA6] mb-3">
          <span>
            Step {step} of {STEPS.length}: <strong className="text-white">{STEPS[step - 1]}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#FF2A42]/15 border border-[#FF2A42]/30 text-[11px] text-red-300 font-medium">
            {Math.round((step / STEPS.length) * 100)}% Complete
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const active = num === step;
            const done = num < step;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(num)}
                className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-center transition ${
                  active
                    ? 'border-[#FF2A42] bg-[#FF2A42]/15'
                    : done
                      ? 'border-[#FF2A42]/40 bg-[#17171B]'
                      : 'border-[#25252B] bg-[#08080A]/60'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                    active || done ? 'bg-[#FF2A42] text-white' : 'bg-[#25252B] text-[#9A9AA6]'
                  }`}
                >
                  {done ? '✓' : num}
                </span>
                <span className={`text-[11px] font-medium ${active ? 'text-white' : 'text-[#9A9AA6]'}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {isLocked && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
          This submission is locked for editing because it is already under evaluation or past the deadline.
        </div>
      )}

      {feedback && (
        <div
          className={`rounded-xl border p-3.5 text-xs flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {submittedReceipt && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
                Submission Confirmed
              </div>
              <div className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">
                Registration ID: <span className="text-[#FF2A42] font-mono">{submittedReceipt.applicationId}</span>
              </div>
              <p className="mt-1 text-xs text-neutral-300">
                Submitted on {new Date(submittedReceipt.submittedAt).toLocaleString('en-IN')}. Save this ID for tracking and Gurugram finale check-in.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(submittedReceipt.applicationId);
                  setCopiedId(true);
                  setTimeout(() => setCopiedId(false), 2000);
                }}
                className="rounded-xl border border-emerald-500/40 bg-[#08080A] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#FF2A42]"
              >
                {copiedId ? 'Copied ✓' : 'Copy Registration ID'}
              </button>
              {onGoToTracking && (
                <button
                  type="button"
                  onClick={onGoToTracking}
                  className="rounded-xl bg-[#FF2A42] hover:bg-[#C8192E] px-4 py-2 text-xs font-semibold text-white shadow-red-glow"
                >
                  Track Submission →
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[#25252B] bg-[#08080A]/75 p-5 sm:p-6">
        <h3 className="font-display text-lg font-semibold text-white mb-4">
          Step {step}: {STEPS[step - 1]}
        </h3>

        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Project Title *</label>
              <input
                disabled={isLocked}
                value={form.project_title}
                onChange={(e) => updateField('project_title', e.target.value)}
                placeholder="e.g. AI-Powered Crop Health Assistant"
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Project Domain *</label>
              <select
                disabled={isLocked}
                value={form.domain}
                onChange={(e) => updateField('domain', e.target.value)}
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              >
                {INNOVATION_DOMAINS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Team Name *</label>
              <input
                disabled={isLocked}
                value={form.team_name}
                onChange={(e) => updateField('team_name', e.target.value)}
                placeholder="Your team name"
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">College Name *</label>
              <input
                disabled={isLocked}
                value={form.college_name}
                onChange={(e) => updateField('college_name', e.target.value)}
                placeholder="Institution name"
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Problem Description *</label>
              <textarea
                disabled={isLocked}
                rows={3}
                value={form.problem_description}
                onChange={(e) => updateField('problem_description', e.target.value)}
                placeholder="Clearly define the real-world problem you are addressing."
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Background Context *</label>
              <textarea
                disabled={isLocked}
                rows={2}
                value={form.problem_background}
                onChange={(e) => updateField('problem_background', e.target.value)}
                placeholder="What existing gaps or limitations make this problem unsolved today?"
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Target Audience *</label>
                <input
                  disabled={isLocked}
                  value={form.target_audience}
                  onChange={(e) => updateField('target_audience', e.target.value)}
                  placeholder="Who directly experiences this problem?"
                  className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Why It Matters *</label>
                <input
                  disabled={isLocked}
                  value={form.why_it_matters}
                  onChange={(e) => updateField('why_it_matters', e.target.value)}
                  placeholder="Social, economic, or environmental significance"
                  className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Solution Description &amp; Core Concept *</label>
              <textarea
                disabled={isLocked}
                rows={3}
                value={form.solution_description}
                onChange={(e) => updateField('solution_description', e.target.value)}
                placeholder="Explain how your solution works end-to-end."
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Innovation &amp; Uniqueness *</label>
              <textarea
                disabled={isLocked}
                rows={2}
                value={form.innovation_uniqueness}
                onChange={(e) => updateField('innovation_uniqueness', e.target.value)}
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Technical Approach *</label>
              <textarea
                disabled={isLocked}
                rows={2}
                value={form.technical_approach}
                onChange={(e) => updateField('technical_approach', e.target.value)}
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Feasibility *</label>
              <textarea
                disabled={isLocked}
                rows={2}
                value={form.feasibility}
                onChange={(e) => updateField('feasibility', e.target.value)}
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Expected Impact *</label>
              <input
                disabled={isLocked}
                value={form.expected_impact}
                onChange={(e) => updateField('expected_impact', e.target.value)}
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Scalability *</label>
              <input
                disabled={isLocked}
                value={form.scalability}
                onChange={(e) => updateField('scalability', e.target.value)}
                placeholder="How can this scale?"
                className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#25252B] bg-[#111114] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold text-white">Team Roster ({team?.members?.length ?? 0} members)</div>
                {onGoToTeam && (
                  <button
                    type="button"
                    onClick={onGoToTeam}
                    className="rounded-lg border border-[#FF2A42]/50 bg-[#FF2A42]/15 px-3 py-1 text-[11px] font-semibold text-red-200 hover:bg-[#FF2A42]/25"
                  >
                    + Add / Manage Team Members
                  </button>
                )}
              </div>
              <div className="mt-2 space-y-1.5 text-xs text-neutral-300">
                {(team?.members ?? []).map((m) => (
                  <div key={m.id} className="flex items-center justify-between">
                    <span>{m.full_name} ({m.role_in_team})</span>
                    <span className="text-[#9A9AA6]">{m.email}</span>
                  </div>
                ))}
                {(!team || !team.members || team.members.length === 0) && (
                  <p className="text-[#9A9AA6]">Manage your team roster in the Team Management tab.</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Leader Contact Email *</label>
                <input
                  disabled={isLocked}
                  type="email"
                  value={form.leader_contact_email}
                  onChange={(e) => updateField('leader_contact_email', e.target.value)}
                  className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Leader Contact Phone *</label>
                <input
                  disabled={isLocked}
                  type="tel"
                  value={form.leader_contact_phone}
                  onChange={(e) => updateField('leader_contact_phone', e.target.value)}
                  className="w-full rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
                />
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <label
              className={`block rounded-xl border-2 border-dashed border-[#25252B] bg-[#111114] p-7 text-center transition ${
                isLocked
                  ? 'opacity-60 cursor-not-allowed'
                  : 'cursor-pointer hover:border-[#FF2A42] hover:bg-[#17171B]'
              }`}
            >
              <Upload className="mx-auto h-7 w-7 text-[#FF2A42]" />
              <div className="mt-2 text-sm font-medium text-white">
                Upload Presentation Deck (PDF, PPT, PPTX · max {maxFileSizeMb} MB)
              </div>
              <p className="mt-1 text-xs text-[#9A9AA6]">
                Click anywhere in this box to choose your file. Stored in private Supabase Storage.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#FF2A42]/15 border border-[#FF2A42]/40 px-4 py-1.5 text-xs font-semibold text-red-200">
                Browse Presentation File
              </span>
              <input
                disabled={isLocked}
                type="file"
                accept=".pdf,.ppt,.pptx"
                onChange={(e) => handleFileSelect(e, 'presentation_deck')}
                className="sr-only"
              />
              {uploadProgress !== null && (
                <div className="mt-3 mx-auto max-w-xs h-1.5 rounded-full bg-[#25252B] overflow-hidden">
                  <div className="h-full bg-[#FF2A42] transition-all" style={{ width: `${uploadProgress}%` }} />
                </div>
              )}
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label
                className={`block rounded-xl border border-[#25252B] bg-[#111114] p-4 text-xs text-neutral-300 transition ${
                  isLocked
                    ? 'opacity-60 cursor-not-allowed'
                    : 'cursor-pointer hover:border-[#FF2A42]/60 hover:bg-[#17171B]'
                }`}
              >
                <span className="font-semibold text-white block mb-1">Supporting Document (Optional)</span>
                <span className="text-[#9A9AA6] block">Click anywhere here to attach PDF / DOC / DOCX</span>
                <input
                  disabled={isLocked}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleFileSelect(e, 'supporting_document')}
                  className="sr-only"
                />
              </label>
              <label
                className={`block rounded-xl border border-[#25252B] bg-[#111114] p-4 text-xs text-neutral-300 transition ${
                  isLocked
                    ? 'opacity-60 cursor-not-allowed'
                    : 'cursor-pointer hover:border-[#FF2A42]/60 hover:bg-[#17171B]'
                }`}
              >
                <span className="font-semibold text-white block mb-1">Project Image (Optional)</span>
                <span className="text-[#9A9AA6] block">Click anywhere here to attach PNG / JPEG / WEBP</span>
                <input
                  disabled={isLocked}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleFileSelect(e, 'project_image')}
                  className="sr-only"
                />
              </label>
            </div>

            {files.length > 0 && (
              <div className="space-y-2">
                {files.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between rounded-xl border border-[#25252B] bg-[#111114] px-4 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5 text-neutral-200">
                      <FileText className="h-4 w-4 text-[#FF2A42]" />
                      <span>{f.file_name}</span>
                      <span className="text-[#9A9AA6]">({formatBytes(f.file_size_bytes)})</span>
                    </div>
                    {!isLocked && (
                      <button
                        type="button"
                        onClick={() => setFiles((prev) => prev.filter((x) => x.id !== f.id))}
                        className="text-rose-400 hover:text-rose-300"
                        aria-label="Remove file"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#25252B] bg-[#111114] p-4 text-xs space-y-2">
              <div className="font-semibold text-white text-sm">Final Review Summary</div>
              <div><strong>Project:</strong> {form.project_title || 'Not entered'}</div>
              <div><strong>Domain:</strong> {form.domain}</div>
              <div><strong>Team:</strong> {form.team_name || 'Not entered'} ({form.college_name || 'N/A'})</div>
              <div><strong>Attached Files:</strong> {files.length}</div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-neutral-300 cursor-pointer">
              <input
                disabled={isLocked}
                type="checkbox"
                checked={form.originality_declared}
                onChange={(e) => updateField('originality_declared', e.target.checked)}
                className="mt-0.5 accent-[#FF2A42]"
              />
              <span>
                I declare that this submission is our team&apos;s original work and all third-party resources are properly acknowledged.
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-neutral-300 cursor-pointer">
              <input
                disabled={isLocked}
                type="checkbox"
                checked={form.terms_accepted}
                onChange={(e) => updateField('terms_accepted', e.target.checked)}
                className="mt-0.5 accent-[#FF2A42]"
              />
              <span>
                I accept the INNOVATE X submission rules, evaluation policy, and privacy policy.
              </span>
            </label>
          </div>
        )}
      </div>

      {/* Wizard Footer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#25252B] px-4 py-2.5 text-xs font-medium text-neutral-200 hover:border-[#FF2A42]/50 disabled:opacity-40 transition"
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isLocked && (
            <button
              type="button"
              disabled={saving}
              onClick={() => persistSubmission('Draft')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#25252B] bg-[#17171B] px-4 py-2.5 text-xs font-semibold text-white hover:border-neutral-500 transition"
            >
              <Save className="h-3.5 w-3.5" /> Save Draft
            </button>
          )}

          {step < STEPS.length ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF2A42] hover:bg-[#C8192E] px-5 py-2.5 text-xs font-semibold text-white shadow-red-glow transition"
            >
              Next: {STEPS[step]} <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            !isLocked && (
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF2A42] hover:bg-[#C8192E] px-5 py-2.5 text-xs font-semibold text-white shadow-red-glow transition"
              >
                <Send className="h-3.5 w-3.5" /> Submit Final Application
              </button>
            )
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Final Submission"
        description="Submit your innovation proposal for Stage 1 evaluation? You can still edit before the deadline unless evaluation has started."
        confirmLabel="Yes, Submit Application"
        loading={saving}
        onConfirm={() => persistSubmission('Submitted')}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
