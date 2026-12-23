'use client';

import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Crown,
  LayoutDashboard,
  Megaphone,
  Plus,
  Rocket,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import { PortalShell, type NavTab } from '@/components/PortalShell';
import { CountdownTimer } from '@/components/CountdownTimer';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { SubmissionWizard } from '@/components/student/SubmissionWizard';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { computeProfileCompletion, formatDateTime } from '@/lib/utils';
import type {
  Announcement,
  AppNotification,
  Profile,
  StallAllocation,
  Submission,
  Team,
  TeamMember,
} from '@/lib/types';

export function StudentDashboard({
  initialProfile,
  initialTeam,
  initialSubmissions,
  initialAnnouncements,
  initialNotifications,
  initialStall,
  deadlineIso,
  maxTeamSize,
  maxFileSizeMb,
}: {
  initialProfile: Profile;
  initialTeam: Team | null;
  initialSubmissions: Submission[];
  initialAnnouncements: Announcement[];
  initialNotifications: AppNotification[];
  initialStall: StallAllocation | null;
  deadlineIso: string;
  maxTeamSize: number;
  maxFileSizeMb: number;
}) {
  const supabaseReady = isSupabaseConfigured();
  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [team, setTeam] = useState<Team | null>(initialTeam);
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions);
  const [editingSub, setEditingSub] = useState<Submission | null>(initialSubmissions[0] ?? null);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);
  const [toast, setToast] = useState<string | null>(null);

  // Team creation / member addition state
  const [teamName, setTeamName] = useState(team?.name ?? '');
  const [teamCollege, setTeamCollege] = useState(team?.college ?? profile.college);
  const [newMember, setNewMember] = useState({
    full_name: '',
    email: '',
    phone: '',
    college: profile.college,
    course: '',
    year_of_study: '2nd Year',
  });
  const [removeMemberId, setRemoveMemberId] = useState<string | null>(null);

  const profilePct = computeProfileCompletion(profile);
  const latestSub = submissions[0] ?? null;

  const tabs: NavTab[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" />, badge: `${profilePct}%` },
    { id: 'team', label: 'Team Management', icon: <Users className="h-4 w-4" />, badge: team?.members?.length ?? 0 },
    { id: 'submission', label: 'Innovation Submission', icon: <Rocket className="h-4 w-4" /> },
    { id: 'tracking', label: 'Submission Tracking', icon: <ClipboardList className="h-4 w-4" />, badge: submissions.length },
    { id: 'results', label: 'Results & Finale', icon: <Award className="h-4 w-4" /> },
  ];

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setToast(null);
    const completed = computeProfileCompletion(profile) === 100;
    const updated = { ...profile, profile_completed: completed };
    setProfile(updated);

    if (supabaseReady) {
      const supabase = createClient();
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: updated.full_name,
          college: updated.college,
          course: updated.course,
          year_of_study: updated.year_of_study,
          phone: updated.phone,
          bio: updated.bio,
          profile_completed: completed,
        })
        .eq('id', profile.id);
      if (error) {
        setToast(`Error: ${error.message}`);
        return;
      }
    }
    setToast('Profile updated successfully.');
  }

  async function createOrUpdateTeam(e: React.FormEvent) {
    e.preventDefault();
    if (!teamName.trim()) return;

    if (!supabaseReady) {
      const updatedTeam: Team = team
        ? { ...team, name: teamName, college: teamCollege }
        : {
            id: `demo-team-${Date.now()}`,
            name: teamName,
            college: teamCollege,
            leader_id: profile.id,
            team_code: 'IX' + Math.random().toString(36).substring(2, 7).toUpperCase(),
            max_members: maxTeamSize,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            members: [
              {
                id: `tm-${Date.now()}`,
                team_id: 'demo-team',
                user_id: profile.id,
                full_name: profile.full_name || 'Team Leader',
                email: profile.email,
                phone: profile.phone,
                college: profile.college,
                course: profile.course,
                year_of_study: profile.year_of_study,
                role_in_team: 'leader',
                created_at: new Date().toISOString(),
              },
            ],
          };
      setTeam(updatedTeam);
      setToast('Team saved in Demo Mode.');
      return;
    }

    const supabase = createClient();
    if (team) {
      const { data, error } = await supabase
        .from('teams')
        .update({ name: teamName, college: teamCollege })
        .eq('id', team.id)
        .select('*')
        .single();
      if (!error && data) setTeam({ ...(data as Team), members: team.members });
      setToast(error ? error.message : 'Team updated.');
    } else {
      const { data, error } = await supabase
        .from('teams')
        .insert({
          name: teamName,
          college: teamCollege,
          leader_id: profile.id,
          max_members: maxTeamSize,
        })
        .select('*')
        .single();
      if (error || !data) {
        setToast(error?.message ?? 'Failed to create team.');
        return;
      }
      const { data: leaderMember } = await supabase
        .from('team_members')
        .insert({
          team_id: data.id,
          user_id: profile.id,
          full_name: profile.full_name || profile.email,
          email: profile.email,
          phone: profile.phone,
          college: profile.college,
          course: profile.course,
          year_of_study: profile.year_of_study,
          role_in_team: 'leader',
        })
        .select('*')
        .single();
      setTeam({ ...(data as Team), members: leaderMember ? [leaderMember as TeamMember] : [] });
      setToast('Team created successfully.');
    }
  }

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    if (!team) return;
    const currentCount = team.members?.length ?? 0;
    if (currentCount >= maxTeamSize) {
      setToast(`Maximum team size (${maxTeamSize}) reached.`);
      return;
    }

    if (!supabaseReady) {
      const member: TeamMember = {
        id: `tm-${Date.now()}`,
        team_id: team.id,
        full_name: newMember.full_name,
        email: newMember.email,
        phone: newMember.phone,
        college: newMember.college,
        course: newMember.course,
        year_of_study: newMember.year_of_study,
        role_in_team: 'member',
        created_at: new Date().toISOString(),
      };
      setTeam({ ...team, members: [...(team.members ?? []), member] });
      setNewMember({ full_name: '', email: '', phone: '', college: profile.college, course: '', year_of_study: '2nd Year' });
      setToast('Team member added.');
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from('team_members')
      .insert({
        team_id: team.id,
        ...newMember,
        role_in_team: 'member',
      })
      .select('*')
      .single();
    if (error || !data) {
      setToast(error?.message ?? 'Could not add team member.');
      return;
    }
    setTeam({ ...team, members: [...(team.members ?? []), data as TeamMember] });
    setNewMember({ full_name: '', email: '', phone: '', college: profile.college, course: '', year_of_study: '2nd Year' });
    setToast('Team member added.');
  }

  async function confirmRemoveMember() {
    if (!team || !removeMemberId) return;
    if (supabaseReady) {
      const supabase = createClient();
      await supabase.from('team_members').delete().eq('id', removeMemberId);
    }
    setTeam({
      ...team,
      members: (team.members ?? []).filter((m) => m.id !== removeMemberId),
    });
    setRemoveMemberId(null);
    setToast('Team member removed.');
  }

  async function assignLeader(memberId: string) {
    if (!team) return;
    const updatedMembers = (team.members ?? []).map((m) => ({
      ...m,
      role_in_team: (m.id === memberId ? 'leader' : 'member') as 'leader' | 'member',
    }));
    setTeam({ ...team, members: updatedMembers });

    if (supabaseReady) {
      const supabase = createClient();
      for (const m of updatedMembers) {
        await supabase.from('team_members').update({ role_in_team: m.role_in_team }).eq('id', m.id);
      }
    }
    setToast('Team leader updated.');
  }

  async function markAllNotificationsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    if (supabaseReady) {
      const supabase = createClient();
      await supabase.from('notifications').update({ is_read: true }).eq('user_id', profile.id);
    }
  }

  return (
    <PortalShell
      role="student"
      title={`Welcome, ${profile.full_name || 'Student Innovator'}`}
      subtitle="Manage your academic profile, team roster, Stage 1 innovation submission, and finalist status."
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      notifications={notifications}
      onMarkAllRead={markAllNotificationsRead}
    >
      {toast && (
        <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-5">
              <div className="text-xs text-[#9A9AA6]">Profile Completion</div>
              <div className="mt-2 font-display text-2xl font-bold text-white">{profilePct}%</div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[#17171B] overflow-hidden">
                <div className="h-full bg-[#FF2A42]" style={{ width: `${profilePct}%` }} />
              </div>
            </div>
            <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-5">
              <div className="text-xs text-[#9A9AA6]">Team Status</div>
              <div className="mt-2 font-display text-xl font-bold text-white">
                {team ? team.name : 'No Team Yet'}
              </div>
              <div className="mt-1 text-xs text-[#9A9AA6]">
                {team ? `${team.members?.length ?? 1} / ${maxTeamSize} members` : 'Create a team to submit'}
              </div>
            </div>
            <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-5">
              <div className="text-xs text-[#9A9AA6]">Latest Submission Status</div>
              <div className="mt-2">
                {latestSub ? <StatusBadge status={latestSub.status} /> : <StatusBadge status="Not Started" />}
              </div>
              <div className="mt-2 text-xs text-[#9A9AA6]">
                {latestSub ? latestSub.application_id : 'Start in Innovation Submission'}
              </div>
            </div>
          </div>

          <CountdownTimer deadlineIso={deadlineIso} />

          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Megaphone className="h-4 w-4 text-[#FF2A42]" /> Official Announcements
            </div>
            <div className="mt-4 space-y-3">
              {initialAnnouncements.map((ann) => (
                <div key={ann.id} className="rounded-xl border border-[#25252B] bg-[#08080A] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-white">{ann.title}</span>
                    <span className="text-[11px] text-slate-500">{formatDateTime(ann.published_at)}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#9A9AA6] leading-relaxed">{ann.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <form onSubmit={saveProfile} className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Student Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">Full Name</label>
              <input
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">Email Address</label>
              <input
                disabled
                value={profile.email}
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-[#9A9AA6]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">College / Institution</label>
              <input
                value={profile.college}
                onChange={(e) => setProfile({ ...profile, college: e.target.value })}
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">Phone</label>
              <input
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">Course</label>
              <input
                value={profile.course}
                onChange={(e) => setProfile({ ...profile, course: e.target.value })}
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">Year of Study</label>
              <select
                value={profile.year_of_study}
                onChange={(e) => setProfile({ ...profile, year_of_study: e.target.value })}
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#FF2A42] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#C8192E]"
          >
            Save Profile
          </button>
        </form>
      )}

      {activeTab === 'team' && (
        <div className="space-y-6">
          <form onSubmit={createOrUpdateTeam} className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                {team ? 'Team Details' : 'Create Your Team'}
              </h2>
              {team && (
                <span className="rounded-lg border border-[#25252B] bg-[#08080A] px-3 py-1 text-xs font-mono text-[#FF2A42]">
                  Code: {team.team_code}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">Team Name</label>
                <input
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">Primary College</label>
                <input
                  required
                  value={teamCollege}
                  onChange={(e) => setTeamCollege(e.target.value)}
                  className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="rounded-xl bg-[#FF2A42] hover:bg-[#C8192E] px-5 py-2.5 text-xs font-semibold text-white shadow-red-glow"
              >
                {team ? 'Update Team Info' : 'Create Team'}
              </button>
              {team && (
                <button
                  type="button"
                  onClick={() => setActiveTab('submission')}
                  className="rounded-xl border border-[#FF2A42]/50 bg-[#FF2A42]/15 hover:bg-[#FF2A42]/25 px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Next: Describe Project &amp; Upload →
                </button>
              )}
            </div>
          </form>

          {team && (
            <>
              <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
                <h3 className="font-display text-lg font-semibold text-white">
                  Team Members ({team.members?.length ?? 0} / {maxTeamSize})
                </h3>
                <div className="mt-4 space-y-3">
                  {(team.members ?? []).map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#25252B] bg-[#08080A] p-4 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-white flex items-center gap-2">
                          {m.full_name}
                          {m.role_in_team === 'leader' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-300">
                              <Crown className="h-3 w-3" /> Leader
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[#9A9AA6]">
                          {m.email} · {m.course} ({m.year_of_study})
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {m.role_in_team !== 'leader' && (
                          <button
                            type="button"
                            onClick={() => assignLeader(m.id)}
                            className="rounded-lg border border-[#25252B] px-2.5 py-1 text-[11px] text-neutral-300 hover:text-white"
                          >
                            Make Leader
                          </button>
                        )}
                        {m.role_in_team !== 'leader' && (
                          <button
                            type="button"
                            onClick={() => setRemoveMemberId(m.id)}
                            className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                            aria-label="Remove member"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {(team.members?.length ?? 0) < maxTeamSize && (
                <form onSubmit={addMember} className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
                  <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
                    <Plus className="h-4 w-4 text-[#FF2A42]" /> Add Team Member
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      required
                      placeholder="Full Name"
                      value={newMember.full_name}
                      onChange={(e) => setNewMember({ ...newMember, full_name: e.target.value })}
                      className="rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email Address"
                      value={newMember.email}
                      onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                      className="rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
                    />
                    <input
                      required
                      placeholder="Phone"
                      value={newMember.phone}
                      onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                      className="rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
                    />
                    <input
                      required
                      placeholder="Course / Degree"
                      value={newMember.course}
                      onChange={(e) => setNewMember({ ...newMember, course: e.target.value })}
                      className="rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#FF2A42] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#C8192E]"
                  >
                    Add Member
                  </button>
                </form>
              )}
            </>
          )}

          <ConfirmDialog
            open={Boolean(removeMemberId)}
            title="Remove Team Member"
            description="Are you sure you want to remove this member from your team?"
            confirmLabel="Remove Member"
            variant="danger"
            onConfirm={confirmRemoveMember}
            onCancel={() => setRemoveMemberId(null)}
          />
        </div>
      )}

      {activeTab === 'submission' && (
        <SubmissionWizard
          userId={profile.id}
          team={team}
          existingSubmission={editingSub}
          maxFileSizeMb={maxFileSizeMb}
          deadlineIso={deadlineIso}
          onGoToTeam={() => setActiveTab('team')}
          onGoToTracking={() => setActiveTab('tracking')}
          onSaved={(saved) => {
            setEditingSub(saved);
            setSubmissions((prev) => {
              const exists = prev.some((s) => s.id === saved.id);
              return exists ? prev.map((s) => (s.id === saved.id ? saved : s)) : [saved, ...prev];
            });
          }}
        />
      )}

      {activeTab === 'tracking' && (
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-white">Submission History &amp; Tracking</h2>
            <button
              type="button"
              onClick={() => {
                setEditingSub(null);
                setActiveTab('submission');
              }}
              className="rounded-xl bg-[#FF2A42] px-4 py-2 text-xs font-semibold text-white"
            >
              + New Submission
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#25252B] text-[#9A9AA6]">
                  <th className="py-3 pr-4">Application ID</th>
                  <th className="py-3 pr-4">Project Title</th>
                  <th className="py-3 pr-4">Domain</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Updated</th>
                  <th className="py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr key={sub.id} className="border-b border-[#25252B]/60 text-neutral-200">
                    <td className="py-3.5 pr-4 font-mono text-[#FF2A42]">{sub.application_id}</td>
                    <td className="py-3.5 pr-4 font-medium">{sub.project_title}</td>
                    <td className="py-3.5 pr-4">{sub.domain}</td>
                    <td className="py-3.5 pr-4"><StatusBadge status={sub.status} /></td>
                    <td className="py-3.5 pr-4 text-[#9A9AA6]">{formatDateTime(sub.updated_at)}</td>
                    <td className="py-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSub(sub);
                          setActiveTab('submission');
                        }}
                        className="text-[#FF2A42] hover:underline"
                      >
                        {['Draft', 'Submitted'].includes(sub.status) ? 'Edit' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))}
                {submissions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#9A9AA6]">
                      No submissions yet. Start your Stage 1 application in the Innovation Submission tab.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'results' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
            <h2 className="font-display text-xl font-bold text-white">Published Results &amp; Finalist Info</h2>
            {latestSub?.status === 'Shortlisted' ? (
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-xs sm:text-sm text-emerald-100 space-y-2">
                <div className="font-semibold text-base text-white">
                  Congratulations! Your team is Shortlisted for Stage 2 (Gurugram).
                </div>
                <p>
                  Application <strong>{latestSub.application_id}</strong> ({latestSub.project_title}) has been selected for the Gurugram Innovation Expo.
                </p>
                {initialStall && (
                  <div className="mt-3 rounded-lg bg-[#08080A] p-3 text-xs text-neutral-200">
                    <strong>Stall Number:</strong> {initialStall.stall_number} ({initialStall.zone}) ·{' '}
                    <strong>Presentation Slot:</strong> {initialStall.presentation_slot}
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs sm:text-sm text-[#9A9AA6]">
                Shortlist results and evaluator feedback will appear here once published by the Admin Committee after Stage 1 evaluation concludes.
              </p>
            )}
          </div>
        </div>
      )}
    </PortalShell>
  );
}
