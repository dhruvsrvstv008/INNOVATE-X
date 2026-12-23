import Link from 'next/link';
import { Award, MapPin, Trophy } from 'lucide-react';
import { CountdownTimer } from '@/components/CountdownTimer';
import { FaqAccordion } from '@/components/FaqAccordion';
import { INNOVATION_DOMAINS } from '@/lib/types';
import { SAMPLE_EVALUATORS } from '@/lib/demo-data';

const STATS = [
  { value: '02', label: 'Competition Stages', accent: false },
  { value: '100', label: 'Shortlisted Finalists', accent: false },
  { value: '20', label: 'Evaluators', accent: false },
  { value: '₹1,80,000', label: 'Total Prize Pool', accent: true },
  { value: 'Gurugram', label: 'Grand Finale', accent: false },
];

export default function HomePage() {
  return (
    <main>
      {/* Hero Section — Clean Full-Bleed Starfield matching reference */}
      <section className="starfield-bg border-b border-[#25252B] min-h-[calc(100vh-100px)] flex items-center justify-center relative overflow-hidden">
        {/* Large Crimson 4-Point Star Flare (Top Right) */}
        <svg
          className="hidden sm:block absolute right-[8%] top-[4%] w-72 h-72 md:w-96 md:h-96 text-[#FF2A42]/75 pointer-events-none drop-shadow-[0_0_28px_rgba(255,42,66,0.55)]"
          viewBox="0 0 200 200"
          fill="none"
        >
          <path
            d="M100 0C103 74 126 97 200 100C126 103 103 126 100 200C97 126 74 103 0 100C74 97 97 74 100 0Z"
            stroke="url(#flareGrad)"
            strokeWidth="1.6"
            fill="url(#flareFill)"
          />
          <defs>
            <linearGradient id="flareGrad" x1="100" y1="0" x2="100" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF2A42" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#FF6B7D" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FF2A42" stopOpacity="0.1" />
            </linearGradient>
            <radialGradient id="flareFill" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF2A42" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#FF2A42" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>

        {/* Bottom-right subtle 4-point star watermark */}
        <svg
          className="hidden md:block absolute right-8 bottom-8 w-8 h-8 text-white/25 pointer-events-none"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8L12 1z" />
        </svg>

        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 py-20 text-center">
          <div className="text-[11px] uppercase tracking-[0.26em] text-[#9A9AA6] font-medium mb-6">
            THE PLACE TO BUILD WHAT&apos;S NEXT
          </div>

          <h1 className="font-display font-extrabold tracking-tight leading-[0.94] text-5xl sm:text-7xl md:text-[90px]">
            <span className="block text-white">EMPOWERING</span>
            <span className="block text-[#FF2A42] mt-1">INNOVATION</span>
          </h1>

          <p className="mt-7 max-w-xl mx-auto text-neutral-300 text-sm sm:text-base leading-relaxed">
            National Innovation Challenge Platform for College Students.
            <br />
            Two-Stage Competition • <span className="text-white font-medium">₹1,80,000 Prize Pool</span>
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="px-7 py-3.5 rounded-full bg-white text-[#C8192E] hover:bg-neutral-100 font-semibold text-sm shadow-[0_0_40px_rgba(255,42,66,0.4)] transition"
            >
              Register Now →
            </Link>
            <Link
              href="/timeline"
              className="px-7 py-3.5 rounded-full bg-[#08080A]/70 border border-[#25252B] hover:border-[#FF2A42]/60 text-white font-medium text-sm transition"
            >
              Explore Challenge
            </Link>
          </div>
        </div>
      </section>

      {/* Countdown & Competition Overview */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-12">
        <div className="flex justify-center">
          <CountdownTimer compact />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 max-w-5xl mx-auto">
          {STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className={`glass-panel rounded-2xl p-4 text-center ${idx === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
            >
              <div
                className={`font-display font-bold text-2xl ${
                  stat.accent ? 'text-[#FF2A42]' : 'text-white'
                }`}
              >
                {stat.value}
              </div>
              <div className="text-xs text-[#9A9AA6] mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Two Stages Summary */}
        <div className="grid md:grid-cols-2 gap-4 max-w-5xl mx-auto">
          <div className="glass-panel rounded-2xl p-6 hover:border-[#FF2A42]/40 transition">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-lg text-white">
                Stage 1: Online Competition
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#FF2A42]/15 text-red-300 border border-[#FF2A42]/30">
                2 Months
              </span>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-neutral-300">
              <li>• Individual registration &amp; team formation</li>
              <li>• Real-world problem statement &amp; PDF/PPT deck upload</li>
              <li>• Structured scoring by 20 evaluators • Top 100 shortlisted</li>
            </ul>
          </div>

          <div className="glass-panel rounded-2xl p-6 hover:border-[#FF2A42]/40 transition">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-lg text-white">
                Stage 2: Offline Grand Finale
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-neutral-800 text-neutral-300 border border-[#25252B]">
                Gurugram
              </span>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-neutral-300">
              <li>• Day 1: Registration, finalist pitches, expo stalls &amp; networking</li>
              <li>• Day 2: Cultural program, guest addresses, results &amp; prizes</li>
              <li>• Dates, venue &amp; stalls configurable via Admin Dashboard</li>
            </ul>
          </div>
        </div>

        {/* Innovation Domains */}
        <div className="flex flex-wrap justify-center gap-2.5 max-w-4xl mx-auto">
          {INNOVATION_DOMAINS.map((domain) => (
            <span
              key={domain}
              className="px-4 py-2 rounded-xl glass-panel text-xs font-medium text-neutral-200 hover:border-[#FF2A42]/40 transition"
            >
              {domain}
            </span>
          ))}
        </div>
      </section>

      {/* Prize Podium */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="text-center mb-10">
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#FF2A42] font-semibold">
            Competition Recognition
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-5xl text-white mt-2">
            ₹1,80,000 Total Prize Pool
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5 items-end">
          <div className="glass-panel rounded-2xl p-6 text-center">
            <Award className="mx-auto h-8 w-8 text-neutral-300 mb-3" />
            <div className="text-xs uppercase tracking-widest text-neutral-400">Second Prize</div>
            <div className="font-display font-bold text-3xl text-white mt-1">₹50,000</div>
            <p className="text-xs text-[#9A9AA6] mt-3">Runner-Up Recognition • Certificates</p>
          </div>
          <div className="glass-panel rounded-2xl p-8 text-center border-[#FF2A42]/70 shadow-red-glow bg-gradient-to-b from-[#200C10] to-[#111114]">
            <Trophy className="mx-auto h-10 w-10 text-amber-400 mb-3" />
            <div className="text-xs uppercase tracking-widest text-amber-400 font-semibold">First Prize</div>
            <div className="font-display font-bold text-4xl text-amber-300 mt-1">₹1,00,000</div>
            <p className="text-xs text-neutral-300 mt-3">National Champion • Certificates • Expo Recognition</p>
          </div>
          <div className="glass-panel rounded-2xl p-6 text-center">
            <Award className="mx-auto h-8 w-8 text-orange-400 mb-3" />
            <div className="text-xs uppercase tracking-widest text-neutral-400">Third Prize</div>
            <div className="font-display font-bold text-3xl text-white mt-1">₹30,000</div>
            <p className="text-xs text-[#9A9AA6] mt-3">Second Runner-Up • Certificates</p>
          </div>
        </div>
      </section>

      {/* Jury Preview (Sample Profiles) */}
      <section className="border-y border-[#25252B] bg-[#111114]/60 py-16 mt-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF2A42]">
                EVALUATOR PANEL (SAMPLE PROFILES)
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">
                20-Evaluator Assessment Panel
              </h2>
              <p className="mt-1.5 text-xs text-[#9A9AA6]">
                Profiles shown below are clearly labeled sample profiles for demonstration until confirmed by organizers.
              </p>
            </div>
            <Link href="/jury" className="text-xs font-semibold text-[#FF2A42] hover:underline shrink-0">
              View all 20 sample profiles →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SAMPLE_EVALUATORS.slice(0, 4).map((ev) => (
              <div key={ev.id} className="rounded-2xl border border-[#25252B] bg-[#08080A] p-5">
                <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-medium text-amber-300">
                  Sample Profile
                </span>
                <h3 className="mt-3 font-display text-base font-semibold text-white">
                  {ev.display_name}
                </h3>
                <p className="mt-1 text-xs text-[#FF2A42]">{ev.designation}</p>
                <p className="mt-2 text-[11px] text-[#9A9AA6]">{ev.expertise.join(' · ')}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gurugram Event Highlight */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-16">
        <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#FF2A42]">
              <MapPin className="h-4 w-4" /> Stage 2 Offline Venue · Gurugram
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Two-Day Grand Finale &amp; Innovation Expo
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-[#9A9AA6]">
              Top 100 teams gather in Gurugram for exhibition stalls, live prototype demos, jury evaluation, industry networking, cultural program, guest addresses, and prize distribution. Dates and venue are configurable by organizers.
            </p>
          </div>
          <Link
            href="/event"
            className="rounded-full bg-[#FF2A42] hover:bg-[#C8192E] px-6 py-3 text-xs font-semibold text-white shadow-red-glow shrink-0 transition"
          >
            View Event Schedule →
          </Link>
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center mb-10">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF2A42]">
            FREQUENTLY ASKED QUESTIONS
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">
            Everything you need to know
          </h2>
        </div>
        <FaqAccordion />
      </section>
    </main>
  );
}
