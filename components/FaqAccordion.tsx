'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const DEFAULT_FAQS = [
  {
    q: 'Who is eligible to participate in INNOVATE X?',
    a: 'College students meeting the organizer-approved eligibility rules. Specific institution, degree, and team-size criteria are configurable by the organizers and published on the Legal & About pages.',
  },
  {
    q: 'How does the two-stage competition work?',
    a: 'Stage 1 is a two-month online competition where teams submit problem statements and PDF/PPT decks. 20 evaluators score submissions on a 100-point rubric to shortlist the Top 100 teams for Stage 2: the two-day Offline Grand Finale & Innovation Expo in Gurugram.',
  },
  {
    q: 'Can we edit our submission after saving?',
    a: 'Yes. Teams can save drafts, update team members, and replace their presentation deck at any time before the Stage 1 submission deadline.',
  },
  {
    q: 'What is the prize distribution?',
    a: 'The total prize pool is ₹1,80,000: First Prize ₹1,00,000, Second Prize ₹50,000, and Third Prize ₹30,000, along with certificates and expo recognition.',
  },
  {
    q: 'Are the listed event dates and evaluator profiles final?',
    a: 'No. In accordance with platform policy, placeholder dates and sample evaluator profiles are clearly labeled and configurable by organizers through the Admin Dashboard.',
  },
];

export function FaqAccordion({ faqs = DEFAULT_FAQS }: { faqs?: { q: string; a: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={faq.q}
            className={cn(
              'rounded-2xl border bg-[#111114] overflow-hidden transition',
              isOpen ? 'border-[#FF2A42]/50' : 'border-[#25252B] hover:border-neutral-700'
            )}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              aria-expanded={isOpen}
            >
              <span className="font-display text-sm sm:text-base font-medium text-white">
                {faq.q}
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 shrink-0 text-[#9A9AA6] transition-transform duration-200',
                  isOpen && 'rotate-180 text-[#FF2A42]'
                )}
              />
            </button>
            {isOpen && (
              <div className="border-t border-[#25252B] px-5 py-4 text-xs sm:text-sm leading-relaxed text-[#9A9AA6]">
                {faq.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
