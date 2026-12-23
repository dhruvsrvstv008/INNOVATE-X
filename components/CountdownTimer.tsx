'use client';

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { DEFAULT_DEADLINE_ISO } from '@/lib/demo-data';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calcTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

export function CountdownTimer({
  deadlineIso = DEFAULT_DEADLINE_ISO,
  compact = false,
}: {
  deadlineIso?: string;
  compact?: boolean;
}) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calcTimeLeft(deadlineIso));

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(calcTimeLeft(deadlineIso)), 1000);
    return () => clearInterval(id);
  }, [deadlineIso]);

  if (compact) {
    return (
      <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full glass-panel text-xs sm:text-sm">
        <span className="uppercase tracking-widest text-[#9A9AA6] text-[11px] flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[#FF2A42]" />
          Submission Deadline Countdown
        </span>
        {timeLeft.expired ? (
          <span className="font-display font-semibold text-amber-300">Window Closed</span>
        ) : (
          <span className="font-display font-semibold text-white tracking-wider tabular-nums">
            {String(timeLeft.days).padStart(2, '0')}d : {String(timeLeft.hours).padStart(2, '0')}h :{' '}
            {String(timeLeft.minutes).padStart(2, '0')}m : {String(timeLeft.seconds).padStart(2, '0')}s
          </span>
        )}
      </div>
    );
  }

  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hrs', value: timeLeft.hours },
    { label: 'Min', value: timeLeft.minutes },
    { label: 'Sec', value: timeLeft.seconds },
  ];

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-[#FF2A42]">
        <Clock className="h-3.5 w-3.5" />
        <span>Stage 1 Submission Window Countdown</span>
      </div>
      {timeLeft.expired ? (
        <div className="text-xs font-medium text-amber-300">
          Submission window closed (configurable in Admin Portal)
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {units.map((u) => (
            <div
              key={u.label}
              className="flex flex-col items-center justify-center rounded-xl border border-[#25252B] bg-[#08080A] px-3 py-2.5"
            >
              <span className="font-display text-xl sm:text-2xl font-bold text-white tabular-nums">
                {String(u.value).padStart(2, '0')}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                {u.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
