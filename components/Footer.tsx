import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-[#25252B] bg-[#08080A] pt-12 pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 pb-10">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#FF2A42]/40 bg-[#FF2A42]/15">
                <svg className="h-3.5 w-3.5 text-[#FF2A42]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8L12 1z" />
                </svg>
              </span>
              <span className="logo-tracked text-sm text-neutral-200">INNOVATE</span>
              <span className="font-display text-base font-bold text-[#FF2A42] -ml-1.5">X</span>
            </Link>
            <p className="text-xs leading-relaxed text-[#9A9AA6] max-w-xs">
              National two-stage student innovation challenge. Online proposals followed by a two-day Grand Finale &amp; Innovation Expo in Gurugram.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 text-xs">
            <span className="font-semibold text-white uppercase tracking-wider text-[11px] mb-1">
              Challenge
            </span>
            <Link href="/about" className="text-[#9A9AA6] hover:text-white transition">About</Link>
            <Link href="/timeline" className="text-[#9A9AA6] hover:text-white transition">Timeline</Link>
            <Link href="/jury" className="text-[#9A9AA6] hover:text-white transition">Jury Panel</Link>
            <Link href="/prizes" className="text-[#9A9AA6] hover:text-white transition">Prizes &amp; Awards</Link>
            <Link href="/event" className="text-[#9A9AA6] hover:text-white transition">Gurugram Finale</Link>
          </div>

          <div className="flex flex-col gap-2.5 text-xs">
            <span className="font-semibold text-white uppercase tracking-wider text-[11px] mb-1">
              Legal &amp; Policies
            </span>
            <Link href="/terms" className="text-[#9A9AA6] hover:text-white transition">Terms &amp; Conditions</Link>
            <Link href="/terms#privacy" className="text-[#9A9AA6] hover:text-white transition">Privacy Policy</Link>
            <Link href="/terms#eligibility" className="text-[#9A9AA6] hover:text-white transition">Eligibility Rules</Link>
            <Link href="/terms#submission-rules" className="text-[#9A9AA6] hover:text-white transition">Submission Rules</Link>
            <Link href="/terms#ip-policy" className="text-[#9A9AA6] hover:text-white transition">Intellectual Property</Link>
            <Link href="/terms#evaluation-policy" className="text-[#9A9AA6] hover:text-white transition">Evaluation Policy</Link>
          </div>

          <div className="flex flex-col gap-2.5 text-xs">
            <span className="font-semibold text-white uppercase tracking-wider text-[11px] mb-1">
              Portals &amp; Support
            </span>
            <Link href="/register" className="text-[#9A9AA6] hover:text-white transition">Student Registration</Link>
            <Link href="/login" className="text-[#9A9AA6] hover:text-white transition">Portal Login</Link>
            <Link href="/contact" className="text-[#9A9AA6] hover:text-white transition">Contact Organizers</Link>
            <span className="text-neutral-500 mt-1">Gurugram, Haryana, India</span>
          </div>
        </div>

        <div className="border-t border-[#25252B] pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[#9A9AA6]">
          <span>INNOVATE X • National Innovation Challenge Platform. Event dates, venue, and judge confirmations are configurable via the Admin Dashboard.</span>
          <span className="text-white font-medium">Prize Pool: ₹1,80,000</span>
        </div>
      </div>
    </footer>
  );
}
