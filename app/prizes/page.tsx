import Link from 'next/link';
import { Award, Trophy } from 'lucide-react';

export default function PrizesPage() {
  return (
    <main>
      <section className="starfield-bg border-b border-[#25252B] py-16 sm:py-22">
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FF2A42]">
            PRIZES &amp; RECOGNITION
          </div>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-white">
            ₹1,80,000 Total Prize Pool
          </h1>
          <p className="mt-4 mx-auto max-w-2xl text-sm sm:text-base text-[#9A9AA6]">
            Rewarding impactful student innovation with cash prizes, national expo recognition in Gurugram, and official certificates. Additional award categories can be configured via the Admin Dashboard.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 space-y-10">
        <div className="grid md:grid-cols-3 gap-5 items-end">
          <div className="glass-panel rounded-2xl p-6 text-center">
            <Award className="mx-auto h-8 w-8 text-neutral-300 mb-3" />
            <div className="text-xs uppercase tracking-widest text-neutral-400">Second Prize</div>
            <div className="font-display font-bold text-3xl text-white mt-1">₹50,000</div>
            <p className="text-xs text-[#9A9AA6] mt-3">Awarded to the first runner-up team following final jury evaluation.</p>
          </div>
          <div className="glass-panel rounded-2xl p-8 text-center border-[#FF2A42]/70 shadow-red-glow bg-gradient-to-b from-[#200C10] to-[#111114]">
            <Trophy className="mx-auto h-10 w-10 text-amber-400 mb-3" />
            <div className="text-xs uppercase tracking-widest text-amber-400 font-semibold">First Prize</div>
            <div className="font-display font-bold text-4xl text-amber-300 mt-1">₹1,00,000</div>
            <p className="text-xs text-neutral-300 mt-3">Awarded to the top-ranked champion team at the Gurugram Grand Finale.</p>
          </div>
          <div className="glass-panel rounded-2xl p-6 text-center">
            <Award className="mx-auto h-8 w-8 text-orange-400 mb-3" />
            <div className="text-xs uppercase tracking-widest text-neutral-400">Third Prize</div>
            <div className="font-display font-bold text-3xl text-white mt-1">₹30,000</div>
            <p className="text-xs text-[#9A9AA6] mt-3">Awarded to the second runner-up team at the Grand Finale.</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              title: 'Certificates & Recognition',
              body: 'Digital participation certificates for eligible teams, shortlist certificates for Top 100 finalists, and winner citations.',
            },
            {
              title: 'Gurugram Innovation Expo',
              body: 'Top 100 teams receive dedicated exhibition stalls and industry networking opportunities during the two-day Gurugram finale.',
            },
            {
              title: 'Additional Award Categories',
              body: 'Organizers may configure special domain awards or mentorship tracks through the Admin Content Management module.',
            },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
              <h2 className="font-display text-lg font-semibold text-white">{c.title}</h2>
              <p className="mt-2 text-xs sm:text-sm text-[#9A9AA6] leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-full bg-[#FF2A42] hover:bg-[#C8192E] px-6 py-3 text-xs font-semibold text-white shadow-red-glow transition"
          >
            Register Your Team →
          </Link>
        </div>
      </section>
    </main>
  );
}
