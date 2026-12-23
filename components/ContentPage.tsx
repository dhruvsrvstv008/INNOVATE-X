import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export interface ContentItem {
  id?: string;
  title: string;
  body: string;
  tag?: string;
}

export default function ContentPage({
  eyebrow,
  title,
  description,
  items,
  ctaHref = '/register',
  ctaLabel = 'Register your team',
}: {
  eyebrow: string;
  title: string;
  description: string;
  items: ContentItem[];
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <main>
      <section className="starfield-bg border-b border-[#25252B] py-16 sm:py-22">
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FF2A42]">
            {eyebrow}
          </div>
          <h1 className="mt-3 mx-auto max-w-3xl font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white">
            {title}
          </h1>
          <p className="mt-4 mx-auto max-w-2xl text-sm sm:text-base leading-relaxed text-[#9A9AA6]">
            {description}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item, idx) => (
            <article
              key={item.id ?? item.title}
              id={item.id}
              className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 transition hover:border-[#FF2A42]/50"
            >
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-[#FF2A42]">
                <span>{String(idx + 1).padStart(2, '0')} / INNOVATE X</span>
                {item.tag && (
                  <span className="rounded-full border border-[#FF2A42]/30 bg-[#FF2A42]/10 px-2.5 py-0.5 text-[9px] text-red-300">
                    {item.tag}
                  </span>
                )}
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-white">
                {item.title}
              </h2>
              <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#9A9AA6]">
                {item.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF2A42] hover:bg-[#C8192E] px-6 py-3 text-xs font-semibold text-white shadow-red-glow transition"
          >
            {ctaLabel} <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
