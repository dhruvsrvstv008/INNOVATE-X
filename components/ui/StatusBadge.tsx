import type { SubmissionStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

const STATUS_STYLES: Record<string, string> = {
  Draft: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Submitted: 'bg-neutral-800 text-neutral-200 border-[#25252B]',
  'Under Review': 'bg-[#FF2A42]/15 text-red-300 border-[#FF2A42]/35',
  'Under Evaluation': 'bg-[#FF2A42]/15 text-red-300 border-[#FF2A42]/35',
  Shortlisted: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'Not Shortlisted': 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  final: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  draft: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  published: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  approved: 'bg-neutral-800 text-neutral-200 border-[#25252B]',
};

export function StatusBadge({ status }: { status: SubmissionStatus | string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap',
        STATUS_STYLES[status] ?? 'bg-neutral-800 text-neutral-300 border-[#25252B]'
      )}
    >
      {status}
    </span>
  );
}
