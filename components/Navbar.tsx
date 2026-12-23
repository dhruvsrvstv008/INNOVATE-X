'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/stages', label: 'Stages' },
  { href: '/timeline', label: 'Timeline' },
  { href: '/jury', label: 'Jury' },
  { href: '/prizes', label: 'Prizes' },
  { href: '/event', label: 'Event' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabaseReady = isSupabaseConfigured();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userState, setUserState] = useState<{
    loggedIn: boolean;
    role: 'student' | 'evaluator' | 'admin';
  }>({ loggedIn: false, role: 'student' });

  useEffect(() => {
    if (!supabaseReady) return;
    const supabase = createClient();

    async function syncUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setUserState({ loggedIn: false, role: 'student' });
        return;
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();
      const role = (profile?.role as 'student' | 'evaluator' | 'admin') ?? 'student';
      setUserState({ loggedIn: true, role });
    }

    syncUser();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      syncUser();
    });

    return () => subscription.unsubscribe();
  }, [supabaseReady, pathname]);

  async function handleSignOut() {
    if (supabaseReady) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    setUserState({ loggedIn: false, role: 'student' });
    setMobileOpen(false);
    router.push('/');
    router.refresh();
  }

  const dashboardHref =
    userState.role === 'admin'
      ? '/admin'
      : userState.role === 'evaluator'
        ? '/evaluator'
        : '/student';

  return (
    <>
      {/* Top Announcement Banner */}
      <div className="w-full bg-[#190A0D] border-b border-[#3A161D] text-center py-2 px-4 text-[11px] sm:text-xs tracking-wider text-neutral-300">
        <span className="text-[#FF2A42] font-semibold">NATIONAL INNOVATION CHALLENGE</span>
        <span className="mx-2 text-neutral-600">•</span>
        REGISTRATION NOW OPEN
        <span className="mx-2 text-neutral-600">•</span>
        TOTAL PRIZE POOL: <span className="text-white font-semibold">₹1,80,000</span>
      </div>

      <header className="sticky top-0 z-40 border-b border-[#25252B] bg-[#08080A]/90 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group"
            onClick={() => setMobileOpen(false)}
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#FF2A42]/40 bg-[#FF2A42]/15">
              <svg className="h-4 w-4 text-[#FF2A42]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8L12 1z" />
              </svg>
            </span>
            <span className="logo-tracked text-sm sm:text-base text-white">INNOVATE</span>
            <span className="font-display text-lg font-bold text-[#FF2A42] -ml-1.5">X</span>
          </Link>

          <div className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'relative py-1 text-xs font-medium transition-colors',
                  pathname === link.href
                    ? 'text-white after:absolute after:inset-x-0 after:-bottom-1 after:h-[2px] after:bg-[#FF2A42]'
                    : 'text-[#9A9AA6] hover:text-white'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2.5">
            {userState.loggedIn ? (
              <>
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FF2A42] hover:bg-[#C8192E] px-4 py-1.5 text-xs font-semibold text-white shadow-red-glow transition"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#25252B] px-3.5 py-1.5 text-xs font-medium text-neutral-300 hover:border-[#FF2A42]/60 hover:text-white transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full border border-[#25252B] px-4 py-1.5 text-xs font-medium text-neutral-200 hover:border-[#FF2A42]/60 transition"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-[#FF2A42] hover:bg-[#C8192E] px-4 py-1.5 text-xs font-semibold text-white shadow-red-glow transition"
                >
                  Register Now →
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden rounded-lg border border-[#25252B] p-2 text-neutral-300 hover:bg-[#17171B] hover:text-white"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#25252B] bg-[#111114] px-4 py-4 space-y-1.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'block rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                  pathname === link.href
                    ? 'bg-[#FF2A42]/15 text-white border border-[#FF2A42]/40'
                    : 'text-[#9A9AA6] hover:bg-[#17171B] hover:text-white'
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 mt-3 border-t border-[#25252B] flex items-center gap-3">
              {userState.loggedIn ? (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full bg-[#FF2A42] py-2.5 text-center text-xs font-semibold text-white"
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex-1 rounded-full border border-[#25252B] py-2.5 text-center text-xs font-semibold text-neutral-200"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full border border-[#25252B] py-2.5 text-center text-xs font-semibold text-neutral-200"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full bg-[#FF2A42] py-2.5 text-center text-xs font-semibold text-white"
                  >
                    Register Now →
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
