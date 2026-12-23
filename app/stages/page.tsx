import Link from 'next/link';
import { CheckCircle2, Globe, MapPin, Rocket, Users } from 'lucide-react';

export default function StagesPage() {
  return (
    <main>
      <section className="starfield-bg border-b border-[#25252B] py-16 sm:py-22">
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FF2A42]">
            COMPETITION ARCHITECTURE
          </div>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white">
            Two Stages. One National Arena.
          </h1>
          <p className="mt-4 mx-auto max-w-2xl text-sm sm:text-base text-[#9A9AA6]">
            From a two-month online ideation &amp; proposal round to a two-day offline Grand Finale &amp; Innovation Expo in Gurugram.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 space-y-8">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Stage 1 */}
          <article className="glass-panel rounded-2xl p-7 border-[#FF2A42]/30">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#FF2A42]">
                <Globe className="h-4 w-4" /> Stage 01 · Online
              </span>
              <span className="rounded-full bg-[#FF2A42]/15 border border-[#FF2A42]/30 px-3 py-0.5 text-[11px] font-medium text-red-300">
                2 Months
              </span>
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-white">
              Online Competition &amp; Shortlisting
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#9A9AA6]">
              Teams identify real-world problems, prepare structured proposals, and upload presentation decks before the submission deadline.
            </p>
            <ul className="mt-5 space-y-3 text-xs sm:text-sm text-neutral-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#FF2A42] shrink-0 mt-0.5" />
                Students register individually and form teams (team size configurable by admin).
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#FF2A42] shrink-0 mt-0.5" />
                6-step submission form with draft auto-save and PDF/PPT/PPTX deck upload.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#FF2A42] shrink-0 mt-0.5" />
                20 evaluators score submissions on a 100-point rubric; Top 100 teams shortlisted.
              </li>
            </ul>
          </article>

          {/* Stage 2 */}
          <article className="glass-panel rounded-2xl p-7">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-white">
                <MapPin className="h-4 w-4 text-[#FF2A42]" /> Stage 02 · Offline Finale
              </span>
              <span className="rounded-full bg-[#17171B] border border-[#25252B] px-3 py-0.5 text-[11px] font-medium text-neutral-300">
                Gurugram · 2 Days
              </span>
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-white">
              Gurugram Grand Finale &amp; Expo
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#9A9AA6]">
              The Top 100 shortlisted teams showcase prototypes live at dedicated exhibition stalls and present to the jury.
            </p>
            <div className="mt-5 space-y-3 text-xs sm:text-sm text-neutral-300">
              <div className="rounded-xl border border-[#25252B] bg-[#08080A] p-4">
                <div className="font-semibold text-[#FF2A42] mb-1">Day 1 Schedule</div>
                Registration and welcome • Finalist presentations • Innovation expo • Exhibition stalls • Jury evaluation • Industry networking.
              </div>
              <div className="rounded-xl border border-[#25252B] bg-[#08080A] p-4">
                <div className="font-semibold text-[#FF2A42] mb-1">Day 2 Schedule</div>
                Cultural program • Guest addresses • Final results • Prize distribution (₹1,80,000 pool) • Closing ceremony.
              </div>
            </div>
          </article>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#25252B] bg-[#111114] p-6">
          <div className="flex items-center gap-3 text-xs sm:text-sm text-neutral-300">
            <Users className="h-5 w-5 text-[#FF2A42] shrink-0" />
            <span>Ready to compete? Form your team and start your Stage 1 submission.</span>
          </div>
          <div className="flex gap-3">
            <Link
              href="/timeline"
              className="rounded-full border border-[#25252B] px-5 py-2.5 text-xs font-semibold text-white hover:border-[#FF2A42]/60 transition"
            >
              View Timeline
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF2A42] hover:bg-[#C8192E] px-5 py-2.5 text-xs font-semibold text-white shadow-red-glow transition"
            >
              <Rocket className="h-3.5 w-3.5" /> Register Now
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
