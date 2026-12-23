'use client';

import { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Megaphone,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react';
import { PortalShell, type NavTab } from '@/components/PortalShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { AdminCharts } from '@/components/admin/AdminCharts';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { downloadCsv, formatDateTime } from '@/lib/utils';
import {
  INNOVATION_DOMAINS,
  type Announcement,
  type Evaluation,
  type EvaluatorProfile,
  type EventInfo,
  type Profile,
  type ShortlistEntry,
  type StallAllocation,
  type Submission,
  type SubmissionStatus,
  type Team,
} from '@/lib/types';

export function AdminDashboard({
  initialStudents,
  initialTeams,
  initialSubmissions,
  initialEvaluators,
  initialEvaluations,
  initialShortlist,
  initialEvent,
  initialStalls,
  initialAnnouncements,
  initialMaxTeamSize,
  initialDeadlineIso,
}: {
  initialStudents: Profile[];
  initialTeams: Team[];
  initialSubmissions: Submission[];
  initialEvaluators: EvaluatorProfile[];
  initialEvaluations: Evaluation[];
  initialShortlist: ShortlistEntry[];
  initialEvent: EventInfo;
  initialStalls: StallAllocation[];
  initialAnnouncements: Announcement[];
  initialMaxTeamSize: number;
  initialDeadlineIso: string;
}) {
  const supabaseReady = isSupabaseConfigured();
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState<string | null>(null);

  const [students] = useState<Profile[]>(initialStudents);
  const [teams] = useState<Team[]>(initialTeams);
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions);
  const [evaluators] = useState<EvaluatorProfile[]>(initialEvaluators);
  const [evaluations] = useState<Evaluation[]>(initialEvaluations);
  const [shortlist, setShortlist] = useState<ShortlistEntry[]>(initialShortlist);
  const [eventInfo, setEventInfo] = useState<EventInfo>(initialEvent);
  const [stalls, setStalls] = useState<StallAllocation[]>(initialStalls);
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);

  // Filters & Selections
  const [studentSearch, setStudentSearch] = useState('');
  const [subSearch, setSubSearch] = useState('');
  const [subDomainFilter, setSubDomainFilter] = useState('All');
  const [subStatusFilter, setSubStatusFilter] = useState('All');
  const [selectedSub, setSelectedSub] = useState<Submission | null>(null);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);

  // Settings & Forms
  const [maxTeamSize, setMaxTeamSize] = useState(initialMaxTeamSize);
  const [deadlineIso, setDeadlineIso] = useState(initialDeadlineIso);
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnBody, setNewAnnBody] = useState('');
  const [newStall, setNewStall] = useState({
    team_id: initialTeams[0]?.id ?? '',
    stall_number: '',
    zone: 'Main Expo Hall',
    presentation_slot: '',
    presentation_room: 'Pitch Hall A',
  });
  const [assignSubId, setAssignSubId] = useState(initialSubmissions[0]?.id ?? '');
  const [assignEvalId, setAssignEvalId] = useState(initialEvaluators[0]?.id ?? '');

  const completedEvals = evaluations.filter((e) => e.status === 'final').length;
  const pendingEvals = Math.max(0, submissions.length * 3 - completedEvals);
  const shortlistedCount = submissions.filter((s) => s.status === 'Shortlisted').length;

  const domainData = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of submissions) {
      map.set(s.domain, (map.get(s.domain) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([domain, count]) => ({ domain, count }));
  }, [submissions]);

  const trendData = useMemo(
    () => [
      { label: 'Week 1', submissions: Math.max(1, Math.round(submissions.length * 0.2)) },
      { label: 'Week 2', submissions: Math.max(1, Math.round(submissions.length * 0.45)) },
      { label: 'Week 3', submissions: Math.max(1, Math.round(submissions.length * 0.75)) },
      { label: 'Current', submissions: submissions.length },
    ],
    [submissions.length]
  );

  const filteredStudents = students.filter(
    (s) =>
      s.full_name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.email.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.college.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const filteredSubmissions = submissions.filter((s) => {
    const matchesQuery =
      s.project_title.toLowerCase().includes(subSearch.toLowerCase()) ||
      s.team_name.toLowerCase().includes(subSearch.toLowerCase()) ||
      s.application_id.toLowerCase().includes(subSearch.toLowerCase());
    const matchesDomain = subDomainFilter === 'All' || s.domain === subDomainFilter;
    const matchesStatus = subStatusFilter === 'All' || s.status === subStatusFilter;
    return matchesQuery && matchesDomain && matchesStatus;
  });

  const tabs: NavTab[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'students', label: 'Students', icon: <Users className="h-4 w-4" />, badge: students.length },
    { id: 'teams', label: 'Teams', icon: <FolderKanban className="h-4 w-4" />, badge: teams.length },
    { id: 'submissions', label: 'Submissions', icon: <BarChart3 className="h-4 w-4" />, badge: submissions.length },
    { id: 'evaluators', label: 'Evaluators', icon: <UserCheck className="h-4 w-4" />, badge: evaluators.length },
    { id: 'evaluations', label: 'Evaluations', icon: <ClipboardCheck className="h-4 w-4" />, badge: completedEvals },
    { id: 'shortlist', label: 'Top 100 Shortlist', icon: <Award className="h-4 w-4" /> },
    { id: 'event', label: 'Gurugram Event', icon: <CalendarDays className="h-4 w-4" /> },
    { id: 'settings', label: 'CMS & Settings', icon: <Settings className="h-4 w-4" /> },
    { id: 'reports', label: 'Reports & CSV', icon: <FileSpreadsheet className="h-4 w-4" /> },
  ];

  async function handleDownloadFile(fileId: string) {
    if (!supabaseReady) {
      setToast('File download requires live Supabase Storage.');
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

  async function updateSubmissionStatus(subId: string, status: SubmissionStatus, notes?: string) {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === subId ? { ...s, status, admin_notes: notes ?? s.admin_notes } : s))
    );
    if (selectedSub?.id === subId) {
      setSelectedSub({ ...selectedSub, status, admin_notes: notes ?? selectedSub.admin_notes });
    }
    if (supabaseReady) {
      const supabase = createClient();
      await supabase
        .from('submissions')
        .update({ status, ...(notes !== undefined ? { admin_notes: notes } : {}) })
        .eq('id', subId);
    }
    setToast(`Submission status updated to ${status}.`);
  }

  async function assignEvaluator() {
    if (!assignSubId || !assignEvalId) return;
    if (supabaseReady) {
      const supabase = createClient();
      const { error } = await supabase.from('evaluator_assignments').upsert(
        { evaluator_id: assignEvalId, submission_id: assignSubId, status: 'assigned' },
        { onConflict: 'evaluator_id,submission_id' }
      );
      if (error) {
        setToast(error.message);
        return;
      }
    }
    setToast('Evaluator assigned to submission.');
  }

  async function generateShortlist() {
    if (!supabaseReady) {
      const ranked: ShortlistEntry[] = submissions
        .map((sub, i) => ({
          id: `sl-${sub.id}`,
          submission_id: sub.id,
          rank_position: i + 1,
          average_score: Number((88 - i * 2.5).toFixed(2)),
          evaluation_count: 3,
          tie_breaker_note: '',
          is_manual_override: false,
          approval_status: 'pending' as const,
          published_at: null,
          submission: sub,
        }))
        .slice(0, 100);
      setShortlist(ranked);
      setToast(`Generated Top ${ranked.length} shortlist ranking (Demo Mode).`);
      return;
    }

    const res = await fetch('/api/admin/shortlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'generate' }),
    });
    const data = await res.json();
    setToast(res.ok ? `Generated Top ${data.count} shortlist.` : data.error);
  }

  async function publishShortlist() {
    if (!supabaseReady) {
      setShortlist((prev) =>
        prev.map((s) => ({ ...s, approval_status: 'published', published_at: new Date().toISOString() }))
      );
      const shortlistedIds = new Set(shortlist.map((s) => s.submission_id));
      setSubmissions((prev) =>
        prev.map((s) => (shortlistedIds.has(s.id) ? { ...s, status: 'Shortlisted' } : s))
      );
      setPublishConfirmOpen(false);
      setToast('Top 100 shortlist published in Demo Mode.');
      return;
    }

    const res = await fetch('/api/admin/shortlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'publish' }),
    });
    const data = await res.json();
    setPublishConfirmOpen(false);
    setToast(res.ok ? `Published ${data.published_count} shortlisted teams & notified students.` : data.error);
  }

  async function saveEventInfo(e: React.FormEvent) {
    e.preventDefault();
    if (supabaseReady) {
      const supabase = createClient();
      await supabase.from('events').update(eventInfo).eq('id', eventInfo.id);
    }
    setToast('Gurugram event configuration saved.');
  }

  async function addStallAllocation(e: React.FormEvent) {
    e.preventDefault();
    if (!newStall.stall_number || !newStall.team_id) return;
    const team = teams.find((t) => t.id === newStall.team_id);
    const created: StallAllocation = {
      id: `stall-${Date.now()}`,
      event_id: eventInfo.id,
      ...newStall,
      team_name: team?.name ?? 'Team',
      notes: '',
    };
    if (supabaseReady) {
      const supabase = createClient();
      await supabase.from('stall_allocations').insert({
        event_id: eventInfo.id,
        team_id: newStall.team_id,
        stall_number: newStall.stall_number,
        zone: newStall.zone,
        presentation_slot: newStall.presentation_slot,
        presentation_room: newStall.presentation_room,
      });
    }
    setStalls((prev) => [...prev, created]);
    setNewStall({ ...newStall, stall_number: '', presentation_slot: '' });
    setToast(`Stall ${created.stall_number} allocated.`);
  }

  async function publishAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!newAnnTitle.trim() || !newAnnBody.trim()) return;
    const ann: Announcement = {
      id: `ann-${Date.now()}`,
      title: newAnnTitle,
      body: newAnnBody,
      audience: 'all',
      is_pinned: false,
      published_at: new Date().toISOString(),
    };
    if (supabaseReady) {
      const supabase = createClient();
      await supabase.from('announcements').insert({
        title: newAnnTitle,
        body: newAnnBody,
        audience: 'all',
      });
    }
    setAnnouncements((prev) => [ann, ...prev]);
    setNewAnnTitle('');
    setNewAnnBody('');
    setToast('Announcement published.');
  }

  async function savePlatformSettings(e: React.FormEvent) {
    e.preventDefault();
    if (supabaseReady) {
      const supabase = createClient();
      await supabase
        .from('platform_settings')
        .upsert({ key: 'team_config', value: { min_size: 1, max_size: maxTeamSize } });
      await supabase
        .from('platform_settings')
        .upsert({ key: 'submission_config', value: { deadline_iso: deadlineIso, max_file_size_mb: 25, submissions_open: true } });
    }
    setToast('Platform settings saved.');
  }

  return (
    <PortalShell
      role="admin"
      title="Admin Control Center"
      subtitle="Manage registrations, submissions, 20 evaluators, Top 100 shortlisting, Gurugram event logistics, and exports."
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

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Registered Students', students.length],
              ['Total Teams', teams.length],
              ['Total Submissions', submissions.length],
              ['Shortlisted Teams', shortlistedCount],
              ['Evaluators', evaluators.length],
              ['Completed Evaluations', completedEvals],
              ['Pending Evaluations', pendingEvals],
              ['Stalls Allocated', stalls.length],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-2xl border border-[#25252B] bg-[#111114] p-4">
                <div className="text-[11px] text-[#9A9AA6]">{label}</div>
                <div className="mt-1.5 font-display text-2xl font-bold text-white">{val}</div>
              </div>
            ))}
          </div>

          <AdminCharts domainData={domainData} trendData={trendData} />
        </div>
      )}

      {activeTab === 'students' && (
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-white">Student Management</h2>
            <input
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Search name, email, or college..."
              className="rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2 text-xs text-white w-64"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#25252B] text-[#9A9AA6]">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">College</th>
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((st) => (
                  <tr key={st.id} className="border-b border-[#25252B]/60 text-neutral-200">
                    <td className="py-3 pr-4 font-medium">{st.full_name || 'N/A'}</td>
                    <td className="py-3 pr-4 text-[#9A9AA6]">{st.email}</td>
                    <td className="py-3 pr-4">{st.college || '-'}</td>
                    <td className="py-3 pr-4">{st.course || '-'}</td>
                    <td className="py-3"><StatusBadge status={st.is_active ? 'Active' : 'Inactive'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'teams' && (
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Team Management</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#25252B] text-[#9A9AA6]">
                  <th className="py-3 pr-4">Team Code</th>
                  <th className="py-3 pr-4">Team Name</th>
                  <th className="py-3 pr-4">College</th>
                  <th className="py-3 pr-4">Members</th>
                  <th className="py-3">Presentation Deck (PPT/PDF)</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((t) => {
                  const teamSub = submissions.find((s) => s.team_id === t.id);
                  const deckFiles = teamSub?.files ?? [];
                  return (
                    <tr key={t.id} className="border-b border-[#25252B]/60 text-neutral-200">
                      <td className="py-3 pr-4 font-mono text-[#FF2A42]">{t.team_code}</td>
                      <td className="py-3 pr-4 font-medium">{t.name}</td>
                      <td className="py-3 pr-4">{t.college}</td>
                      <td className="py-3 pr-4">{t.members?.length ?? 1} / {t.max_members}</td>
                      <td className="py-3">
                        {deckFiles.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {deckFiles.map((f) => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => handleDownloadFile(f.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#25252B] bg-[#08080A] px-2.5 py-1 text-[11px] text-neutral-200 hover:border-[#FF2A42]"
                              >
                                <FileText className="h-3 w-3 text-[#FF2A42]" />
                                <span className="max-w-[160px] truncate">{f.file_name}</span>
                                <Download className="h-3 w-3 text-[#9A9AA6]" />
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[#9A9AA6]">No deck uploaded</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'submissions' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-white">Submission Management</h2>
              <div className="flex flex-wrap gap-2">
                <input
                  value={subSearch}
                  onChange={(e) => setSubSearch(e.target.value)}
                  placeholder="Search ID, project, team..."
                  className="rounded-xl border border-[#25252B] bg-[#08080A] px-3 py-2 text-xs text-white"
                />
                <select
                  value={subDomainFilter}
                  onChange={(e) => setSubDomainFilter(e.target.value)}
                  className="rounded-xl border border-[#25252B] bg-[#08080A] px-3 py-2 text-xs text-white"
                >
                  <option value="All">All Domains</option>
                  {INNOVATION_DOMAINS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <select
                  value={subStatusFilter}
                  onChange={(e) => setSubStatusFilter(e.target.value)}
                  className="rounded-xl border border-[#25252B] bg-[#08080A] px-3 py-2 text-xs text-white"
                >
                  <option value="All">All Statuses</option>
                  {['Draft', 'Submitted', 'Under Review', 'Under Evaluation', 'Shortlisted', 'Not Shortlisted'].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#25252B] text-[#9A9AA6]">
                    <th className="py-3 pr-4">App ID</th>
                    <th className="py-3 pr-4">Project</th>
                    <th className="py-3 pr-4">Team</th>
                    <th className="py-3 pr-4">Domain</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubmissions.map((s) => (
                    <tr key={s.id} className="border-b border-[#25252B]/60 text-neutral-200">
                      <td className="py-3 pr-4 font-mono text-[#FF2A42]">{s.application_id}</td>
                      <td className="py-3 pr-4 font-medium">{s.project_title}</td>
                      <td className="py-3 pr-4">{s.team_name}</td>
                      <td className="py-3 pr-4">{s.domain}</td>
                      <td className="py-3 pr-4"><StatusBadge status={s.status} /></td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => setSelectedSub(s)}
                          className="text-[#FF2A42] hover:underline"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {selectedSub && (
            <div className="rounded-2xl border border-[#FF2A42]/40 bg-[#111114] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  {selectedSub.application_id} — {selectedSub.project_title}
                </h3>
                <select
                  value={selectedSub.status}
                  onChange={(e) => updateSubmissionStatus(selectedSub.id, e.target.value as SubmissionStatus)}
                  className="rounded-xl border border-[#25252B] bg-[#08080A] px-3 py-1.5 text-xs text-white"
                >
                  {['Draft', 'Submitted', 'Under Review', 'Under Evaluation', 'Shortlisted', 'Not Shortlisted'].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                <strong>Problem:</strong> {selectedSub.problem_description}
              </p>
              <p className="text-xs text-neutral-300 leading-relaxed">
                <strong>Solution:</strong> {selectedSub.solution_description}
              </p>
              <div>
                <div className="text-xs font-medium text-[#9A9AA6] mb-2">Uploaded Presentation &amp; Files</div>
                {(selectedSub.files?.length ?? 0) > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedSub.files?.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => handleDownloadFile(f.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2 text-xs text-neutral-200 hover:border-[#FF2A42]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#FF2A42]" />
                        <span>{f.file_name}</span>
                        <Download className="h-3.5 w-3.5 text-[#9A9AA6]" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#9A9AA6]">No files attached to this submission.</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9A9AA6] mb-1">Internal Admin Notes</label>
                <div className="flex gap-2">
                  <input
                    value={selectedSub.admin_notes}
                    onChange={(e) => setSelectedSub({ ...selectedSub, admin_notes: e.target.value })}
                    className="flex-1 rounded-xl border border-[#25252B] bg-[#08080A] px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => updateSubmissionStatus(selectedSub.id, selectedSub.status, selectedSub.admin_notes)}
                    className="rounded-xl bg-[#FF2A42] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'evaluators' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-white">Assign Evaluator to Submission</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={assignSubId}
                onChange={(e) => setAssignSubId(e.target.value)}
                className="rounded-xl border border-[#25252B] bg-[#08080A] px-3 py-2.5 text-xs text-white"
              >
                {submissions.map((s) => (
                  <option key={s.id} value={s.id}>{s.application_id} · {s.project_title}</option>
                ))}
              </select>
              <select
                value={assignEvalId}
                onChange={(e) => setAssignEvalId(e.target.value)}
                className="rounded-xl border border-[#25252B] bg-[#08080A] px-3 py-2.5 text-xs text-white"
              >
                {evaluators.map((ev) => (
                  <option key={ev.id} value={ev.id}>{ev.display_name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={assignEvaluator}
                className="rounded-xl bg-[#FF2A42] px-4 py-2.5 text-xs font-semibold text-white"
              >
                Assign Evaluator
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
            <h3 className="font-display text-lg font-bold text-white mb-4">Evaluator Roster ({evaluators.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {evaluators.map((ev) => (
                <div key={ev.id} className="rounded-xl border border-[#25252B] bg-[#08080A] p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{ev.display_name}</span>
                    {ev.is_sample_profile && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-300">
                        Sample Profile
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[#9A9AA6]">{ev.designation}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'evaluations' && (
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
          <h2 className="font-display text-xl font-bold text-white mb-4">Evaluation Score Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#25252B] text-[#9A9AA6]">
                  <th className="py-3 pr-4">Submission</th>
                  <th className="py-3 pr-4">Evaluator</th>
                  <th className="py-3 pr-4">Total Score</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Comments</th>
                </tr>
              </thead>
              <tbody>
                {evaluations.map((ev) => (
                  <tr key={ev.id} className="border-b border-[#25252B]/60 text-neutral-200">
                    <td className="py-3 pr-4 font-mono">{ev.submission_id}</td>
                    <td className="py-3 pr-4">{ev.evaluator_id}</td>
                    <td className="py-3 pr-4 font-bold text-white">{ev.total_score} / 100</td>
                    <td className="py-3 pr-4"><StatusBadge status={ev.status} /></td>
                    <td className="py-3 text-[#9A9AA6] max-w-xs truncate">{ev.comments}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'shortlist' && (
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Top 100 Shortlist &amp; Approval</h2>
              <p className="text-xs text-[#9A9AA6] mt-1">
                Ranks eligible submissions by average score with transparent Innovation &amp; Feasibility tie-breaking.
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={generateShortlist}
                className="rounded-xl border border-[#25252B] bg-[#08080A] px-4 py-2 text-xs font-semibold text-white hover:border-[#FF2A42]"
              >
                Compute Top 100 Ranking
              </button>
              <button
                type="button"
                onClick={() => setPublishConfirmOpen(true)}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Approve &amp; Publish Results
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#25252B] text-[#9A9AA6]">
                  <th className="py-3 pr-4">Rank</th>
                  <th className="py-3 pr-4">Project</th>
                  <th className="py-3 pr-4">Avg Score</th>
                  <th className="py-3 pr-4">Evaluations</th>
                  <th className="py-3">Approval</th>
                </tr>
              </thead>
              <tbody>
                {shortlist.map((sl) => (
                  <tr key={sl.id} className="border-b border-[#25252B]/60 text-neutral-200">
                    <td className="py-3 pr-4 font-bold text-[#FF2A42]">#{sl.rank_position}</td>
                    <td className="py-3 pr-4">{sl.submission?.project_title ?? sl.submission_id}</td>
                    <td className="py-3 pr-4 font-semibold">{sl.average_score}</td>
                    <td className="py-3 pr-4">{sl.evaluation_count}</td>
                    <td className="py-3"><StatusBadge status={sl.approval_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ConfirmDialog
            open={publishConfirmOpen}
            title="Approve & Publish Top 100 Shortlist?"
            description="This will mark ranked teams as Shortlisted, publish results to student portals, and send in-app notifications."
            confirmLabel="Publish Shortlist"
            onConfirm={publishShortlist}
            onCancel={() => setPublishConfirmOpen(false)}
          />
        </div>
      )}

      {activeTab === 'event' && (
        <div className="space-y-6">
          <form onSubmit={saveEventInfo} className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-white">Gurugram Grand Finale Configuration</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                value={eventInfo.venue_name}
                onChange={(e) => setEventInfo({ ...eventInfo, venue_name: e.target.value })}
                placeholder="Venue Name"
                className="rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-xs text-white"
              />
              <input
                value={eventInfo.venue_address}
                onChange={(e) => setEventInfo({ ...eventInfo, venue_address: e.target.value })}
                placeholder="Venue Address"
                className="rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-xs text-white"
              />
              <input
                value={eventInfo.day_1_date}
                onChange={(e) => setEventInfo({ ...eventInfo, day_1_date: e.target.value })}
                placeholder="Day 1 Date"
                className="rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-xs text-white"
              />
              <input
                value={eventInfo.day_2_date}
                onChange={(e) => setEventInfo({ ...eventInfo, day_2_date: e.target.value })}
                placeholder="Day 2 Date"
                className="rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-xs text-white"
              />
            </div>
            <button type="submit" className="rounded-xl bg-[#FF2A42] px-5 py-2.5 text-xs font-semibold text-white">
              Save Event Details
            </button>
          </form>

          <form onSubmit={addStallAllocation} className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">Assign Expo Stall &amp; Presentation Slot</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <select
                value={newStall.team_id}
                onChange={(e) => setNewStall({ ...newStall, team_id: e.target.value })}
                className="rounded-xl border border-[#25252B] bg-[#08080A] px-3 py-2 text-xs text-white"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              <input
                required
                placeholder="Stall # (e.g. A-02)"
                value={newStall.stall_number}
                onChange={(e) => setNewStall({ ...newStall, stall_number: e.target.value })}
                className="rounded-xl border border-[#25252B] bg-[#08080A] px-3 py-2 text-xs text-white"
              />
              <input
                required
                placeholder="Slot (e.g. Day 1 · 11:30 AM)"
                value={newStall.presentation_slot}
                onChange={(e) => setNewStall({ ...newStall, presentation_slot: e.target.value })}
                className="rounded-xl border border-[#25252B] bg-[#08080A] px-3 py-2 text-xs text-white"
              />
              <button type="submit" className="rounded-xl bg-[#FF2A42] px-4 py-2 text-xs font-semibold text-white">
                Allocate Stall
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <form onSubmit={savePlatformSettings} className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-white">Competition Parameters</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-neutral-300 mb-1.5">Maximum Team Size</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={maxTeamSize}
                  onChange={(e) => setMaxTeamSize(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-300 mb-1.5">Submission Deadline (ISO)</label>
                <input
                  value={deadlineIso}
                  onChange={(e) => setDeadlineIso(e.target.value)}
                  className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-xs text-white"
                />
              </div>
            </div>
            <button type="submit" className="rounded-xl bg-[#FF2A42] px-5 py-2.5 text-xs font-semibold text-white">
              Save Configuration
            </button>
          </form>

          <form onSubmit={publishAnnouncement} className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-[#FF2A42]" /> Publish Announcement
            </h3>
            <input
              required
              placeholder="Announcement title"
              value={newAnnTitle}
              onChange={(e) => setNewAnnTitle(e.target.value)}
              className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-xs text-white"
            />
            <textarea
              required
              rows={3}
              placeholder="Announcement details..."
              value={newAnnBody}
              onChange={(e) => setNewAnnBody(e.target.value)}
              className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-xs text-white"
            />
            <button type="submit" className="rounded-xl bg-[#FF2A42] px-5 py-2.5 text-xs font-semibold text-white">
              Publish to Portals ({announcements.length})
            </button>
          </form>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Reports &amp; CSV Exports</h2>
          <p className="text-xs text-[#9A9AA6]">
            Export competition records in CSV format for offline verification and university reporting.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'innovatex-submissions.csv',
                  ['Application ID', 'Project Title', 'Team', 'College', 'Domain', 'Status', 'Submitted At'],
                  submissions.map((s) => [
                    s.application_id,
                    s.project_title,
                    s.team_name,
                    s.college_name,
                    s.domain,
                    s.status,
                    formatDateTime(s.submitted_at),
                  ])
                )
              }
              className="flex items-center justify-between rounded-xl border border-[#25252B] bg-[#08080A] px-4 py-3 text-xs font-semibold text-white hover:border-[#FF2A42]"
            >
              <span>Export Submissions CSV</span>
              <Download className="h-4 w-4 text-[#FF2A42]" />
            </button>
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'innovatex-teams.csv',
                  ['Team Code', 'Team Name', 'College', 'Max Members'],
                  teams.map((t) => [t.team_code, t.name, t.college, t.max_members])
                )
              }
              className="flex items-center justify-between rounded-xl border border-[#25252B] bg-[#08080A] px-4 py-3 text-xs font-semibold text-white hover:border-[#FF2A42]"
            >
              <span>Export Teams CSV</span>
              <Download className="h-4 w-4 text-[#FF2A42]" />
            </button>
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'innovatex-evaluations.csv',
                  ['Submission ID', 'Evaluator ID', 'Total Score', 'Status', 'Comments'],
                  evaluations.map((e) => [e.submission_id, e.evaluator_id, e.total_score, e.status, e.comments])
                )
              }
              className="flex items-center justify-between rounded-xl border border-[#25252B] bg-[#08080A] px-4 py-3 text-xs font-semibold text-white hover:border-[#FF2A42]"
            >
              <span>Export Evaluation Results CSV</span>
              <Download className="h-4 w-4 text-[#FF2A42]" />
            </button>
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'innovatex-shortlist.csv',
                  ['Rank', 'Submission ID', 'Average Score', 'Approval Status'],
                  shortlist.map((sl) => [sl.rank_position, sl.submission_id, sl.average_score, sl.approval_status])
                )
              }
              className="flex items-center justify-between rounded-xl border border-[#25252B] bg-[#08080A] px-4 py-3 text-xs font-semibold text-white hover:border-[#FF2A42]"
            >
              <span>Export Top 100 Shortlist CSV</span>
              <Download className="h-4 w-4 text-[#FF2A42]" />
            </button>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
