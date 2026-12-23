import Link from 'next/link';
import { Award, Trophy } from 'lucide-react';

const MILESTONES = [
  { date: 'Phase 01', title: 'Registration Opens', sub: 'Configurable', active: true },
  { date: 'Phase 02', title: 'Submission Window Closes', sub: '2-Month Window', active: true, badge: 'Active' },
  { date: 'Phase 03', title: 'Evaluator Review (20 Evaluators)', sub: 'Structured Scoring', active: false },
  { date: 'Phase 04', title: 'Top 100 Teams Announced', sub: 'Shortlist reveal', active: false },
  { date: 'Phase 05', title: 'Grand Finale (Gurugram)', sub: 'Exhibition & Presentations', active: false },
  { date: 'Phase 06', title: 'Winner Announcement & Prize Distribution', sub: 'Closing Ceremony', active: false },
];

export default function TimelinePage() {
  return (
    <main className="starfield-bg min-h-screen">
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-18 space-y-10">
        <div className="text-center">
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#9A9AA6] font-semibold">
            COMPETITION ROADMAP &amp; RECOGNITION
          </div>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-white mt-2">
            Two Stages. One National Arena.
          </h1>
          <p className="text-[#9A9AA6] text-sm sm:text-base mt-3 max-w-2xl mx-auto">
            Follow the journey from online problem submission to the offline Grand Finale in Gurugram.
          </p>
        </div>

        {/* Two Stage Summary Cards matching Image 2 */}
        <div className="grid md:grid-cols-2 gap-5">
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <span className="font-display font-semibold text-base text-white">STAGE 1: ONLINE COMPETITION</span>
              <span className="text-xs text-[#9A9AA6]">2 Months</span>
            </div>
            <div className="mt-2 inline-block px-2.5 py-0.5 rounded-md bg-[#FF2A42]/15 border border-[#FF2A42]/30 text-[11px] text-red-300">
              Configurable Dates
            </div>
            <p className="mt-3 text-xs sm:text-sm text-[#9A9AA6] leading-relaxed">
              Individual &amp; Team Registration • Identify Real-World Problem Statements • Upload Presentation Decks (PDF/PPT) • Expert Evaluation by 20 Evaluators • Top 100 Teams Shortlisted
            </p>
          </div>
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <span className="font-display font-semibold text-base text-white">STAGE 2: OFFLINE GRAND FINALE</span>
              <span className="text-xs text-[#9A9AA6]">Gurugram</span>
            </div>
            <div className="mt-2 inline-block px-2.5 py-0.5 rounded-md bg-[#FF2A42]/15 border border-[#FF2A42]/30 text-[11px] text-red-300">
              Day 1 &amp; Day 2 • Offline Expo
            </div>
            <p className="mt-3 text-xs sm:text-sm text-[#9A9AA6] leading-relaxed">
              Innovation Exhibition Stalls • Finalist Presentations to Jury • Industry Networking • Cultural Program &amp; Guest Addresses • Grand Prize Distribution
            </p>
          </div>
        </div>

        {/* Horizontal 6-Milestone Timeline matching Image 2 */}
        <div className="rounded-2xl p-6 sm:p-8 overflow-x-auto">
          <div className="min-w-[720px] relative flex justify-between items-start">
            <div className="absolute top-[30px] left-12 right-12 h-[2px] bg-[#25252B]" />
            <div className="absolute top-[30px] left-12 w-[22%] h-[2px] bg-gradient-to-r from-[#FF2A42] to-[#FF2A42]/60" />
            {MILESTONES.map((m) => (
              <div key={m.title} className="relative z-10 text-center w-1/6 px-2">
                <div className="text-[11px] text-[#9A9AA6] mb-2">{m.date}</div>
                <div
                  className={`w-4 h-4 rounded-full mx-auto flex items-center justify-center ${
                    m.active
                      ? 'bg-[#FF2A42] ring-4 ring-[#FF2A42]/25'
                      : 'bg-[#111114] border-2 border-[#FF2A42]/70'
                  }`}
                >
                  {m.active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
                <div className="text-xs font-semibold text-white mt-3 leading-snug">{m.title}</div>
                <div className="text-[11px] text-[#9A9AA6] mt-1">{m.sub}</div>
                {m.badge && (
                  <div className="mt-2 inline-block rounded-md bg-[#FF2A42]/15 border border-[#FF2A42]/30 px-2 py-0.5 text-[10px] text-red-300">
                    {m.badge}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Prize Showcase matching Image 2 */}
        <div className="grid md:grid-cols-3 gap-5 items-end">
          <div className="glass-panel rounded-2xl p-6 text-center">
            <Award className="mx-auto h-7 w-7 text-neutral-300 mb-3" />
            <div className="text-xs uppercase tracking-widest text-neutral-300 font-semibold">SECOND PRIZE • ₹50,000</div>
            <p className="text-xs text-[#9A9AA6] mt-2">Runner-Up Trophy • Certificates • Mentorship Access</p>
          </div>
          <div className="glass-panel rounded-2xl p-8 text-center border-amber-400/60 shadow-red-glow bg-gradient-to-b from-[#2A1A10]/60 via-[#190A0D] to-[#111114]">
            <Trophy className="mx-auto h-9 w-9 text-amber-400 mb-3" />
            <div className="text-sm uppercase tracking-widest text-amber-300 font-bold">FIRST PRIZE • ₹1,00,000</div>
            <p className="text-xs text-neutral-300 mt-2">National Champion Trophy • Certificates of Excellence • Incubation Support</p>
          </div>
          <div className="glass-panel rounded-2xl p-6 text-center">
            <Award className="mx-auto h-7 w-7 text-orange-400 mb-3" />
            <div className="text-xs uppercase tracking-widest text-neutral-300 font-semibold">THIRD PRIZE • ₹30,000</div>
            <p className="text-xs text-[#9A9AA6] mt-2">Second Runner-Up Trophy • Certificates • Networking Access</p>
          </div>
        </div>

        <div className="glass-panel rounded-xl py-3.5 px-5 text-center border-[#FF2A42]/30 text-xs sm:text-sm text-neutral-300">
          Total Prize Pool: <span className="text-white font-semibold">₹1,80,000</span> • Certificates for all Top 100 Shortlisted Teams •{' '}
          <Link href="/stages" className="text-[#FF2A42] font-semibold hover:underline">
            Explore Stage Details →
          </Link>
        </div>
      </div>
    </main>
  );
}
