import Link from 'next/link';
import { CalendarDays, MapPin, Mic, Store, Users } from 'lucide-react';
import { SAMPLE_EVENT, SAMPLE_SCHEDULES } from '@/lib/demo-data';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import type { EventInfo, EventScheduleItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function EventPage() {
  let event: EventInfo = SAMPLE_EVENT;
  let schedules: EventScheduleItem[] = SAMPLE_SCHEDULES;

  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      const { data: ev } = await supabase.from('events').select('*').limit(1).maybeSingle();
      if (ev) event = ev as EventInfo;
      const { data: sched } = await supabase
        .from('event_schedules')
        .select('*')
        .order('day_number', { ascending: true })
        .order('sort_order', { ascending: true });
      if (sched && sched.length > 0) schedules = sched as EventScheduleItem[];
    } catch {
      // Fallback to configurable defaults if tables aren't migrated yet
    }
  }

  const day1 = schedules.filter((s) => s.day_number === 1);
  const day2 = schedules.filter((s) => s.day_number === 2);

  return (
    <main>
      <section className="starfield-bg border-b border-[#25252B] py-16 sm:py-22">
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF2A42]">
            <MapPin className="h-3.5 w-3.5" /> STAGE 2 · OFFLINE GRAND FINALE ({event.city.toUpperCase()})
          </div>
          <h1 className="mt-4 max-w-3xl font-display text-4xl sm:text-5xl font-bold text-white">
            {event.title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#9A9AA6]">
            {event.expo_info}
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-xs text-neutral-300">
            <span className="rounded-xl border border-[#25252B] bg-[#111114] px-4 py-2">
              <strong>Venue:</strong> {event.venue_name}
            </span>
            <span className="rounded-xl border border-[#25252B] bg-[#111114] px-4 py-2">
              <strong>Location:</strong> {event.venue_address}
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
            <Store className="h-6 w-6 text-[#FF2A42]" />
            <h2 className="mt-3 font-display text-lg font-semibold text-white">Exhibition Stalls</h2>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#9A9AA6]">
              Each of the Top 100 shortlisted teams receives an assigned exhibition stall number and zone in the Innovation Expo Hall, managed via the Admin Portal.
            </p>
          </div>
          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
            <Mic className="h-6 w-6 text-[#FF2A42]" />
            <h2 className="mt-3 font-display text-lg font-semibold text-white">Presentation Slots</h2>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#9A9AA6]">
              {event.presentation_guidelines}
            </p>
          </div>
          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
            <Users className="h-6 w-6 text-[#FF2A42]" />
            <h2 className="mt-3 font-display text-lg font-semibold text-white">Industry Networking</h2>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#9A9AA6]">
              Dedicated networking sessions connect finalist teams with jury members, mentors, and visiting industry guests.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            { day: 1, dateLabel: event.day_1_date, items: day1 },
            { day: 2, dateLabel: event.day_2_date, items: day2 },
          ].map((block) => (
            <div key={block.day} className="rounded-2xl border border-[#25252B] bg-[#111114] p-6">
              <div className="flex items-center justify-between border-b border-[#25252B] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#FF2A42]">
                    Day {block.day} Schedule
                  </span>
                  <h3 className="mt-1 font-display text-xl font-bold text-white">
                    {block.dateLabel}
                  </h3>
                </div>
                <CalendarDays className="h-5 w-5 text-[#9A9AA6]" />
              </div>

              <div className="mt-5 space-y-4">
                {block.items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#25252B] bg-[#08080A] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#FF2A42]">
                      <span>{item.time_slot}</span>
                      <span className="text-[#9A9AA6]">{item.location}</span>
                    </div>
                    <h4 className="mt-1.5 font-display text-sm font-semibold text-white">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs text-[#9A9AA6]">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#25252B] bg-[#111114] p-6">
          <p className="text-xs sm:text-sm text-neutral-300">
            Venue details, dates, stall allocations, and schedules are dynamically configurable by organizers in the Admin Portal.
          </p>
          <Link
            href="/register"
            className="rounded-full bg-[#FF2A42] hover:bg-[#C8192E] px-5 py-2.5 text-xs font-semibold text-white shadow-red-glow transition"
          >
            Register for Stage 1 →
          </Link>
        </div>
      </section>
    </main>
  );
}
