'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Bell, LogOut, ShieldAlert, Sparkles } from 'lucide-react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import type { AppNotification, UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';

export interface NavTab {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
}

export function PortalShell({
  role,
  title,
  subtitle,
  tabs,
  activeTab,
  onTabChange,
  notifications = [],
  onMarkAllRead,
  children,
}: {
  role: UserRole;
  title: string;
  subtitle: string;
  tabs: NavTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  notifications?: AppNotification[];
  onMarkAllRead?: () => void;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const supabaseReady = isSupabaseConfigured();
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  async function handleSignOut() {
    if (supabaseReady) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
      {!supabaseReady && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              <strong>Demo Mode Active:</strong> Showing illustrative data in browser state. Add Supabase credentials to <code>.env.local</code> for live database persistence, RLS, and file storage.
            </span>
          </div>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#25252B]">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF2A42]">
            <Sparkles className="h-3.5 w-3.5" /> {role.toUpperCase()} PORTAL
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">{title}</h1>
          <p className="mt-1 text-xs sm:text-sm text-[#9A9AA6]">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3 relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative inline-flex items-center gap-2 rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2 text-xs font-medium text-neutral-200 hover:border-[#FF2A42]/50 transition"
          >
            <Bell className="h-4 w-4 text-[#FF2A42]" />
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF2A42] px-1.5 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <Link
            href="/"
            className="rounded-xl border border-[#25252B] bg-[#111114] px-3.5 py-2 text-xs font-medium text-neutral-300 hover:text-white transition"
          >
            Public Site
          </Link>

          {notifOpen && (
            <div className="absolute right-0 top-12 z-40 w-80 sm:w-96 rounded-2xl border border-[#25252B] bg-[#111114] p-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#25252B] pb-2.5">
                <span className="text-xs font-semibold text-white">In-App Notifications</span>
                {unreadCount > 0 && onMarkAllRead && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-[11px] text-[#FF2A42] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="mt-3 max-h-72 overflow-y-auto space-y-2.5">
                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#9A9AA6]">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={cn(
                        'rounded-xl border p-3 text-xs',
                        n.is_read
                          ? 'border-[#25252B] bg-[#08080A] text-[#9A9AA6]'
                          : 'border-[#FF2A42]/40 bg-[#FF2A42]/10 text-neutral-200'
                      )}
                    >
                      <div className="font-semibold text-white">{n.title}</div>
                      <p className="mt-1 leading-relaxed">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Layout */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-3 flex lg:flex-col gap-1.5 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition text-left',
                  activeTab === tab.id
                    ? 'bg-[#FF2A42]/15 text-white border border-[#FF2A42]/40'
                    : 'text-[#9A9AA6] hover:bg-[#17171B] hover:text-white border border-transparent'
                )}
              >
                <span className="flex items-center gap-2.5">
                  {tab.icon}
                  <span>{tab.label}</span>
                </span>
                {tab.badge !== undefined && (
                  <span className="rounded-full bg-[#17171B] border border-[#25252B] px-2 py-0.5 text-[10px] text-neutral-300">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}

            <button
              type="button"
              onClick={handleSignOut}
              className="lg:mt-4 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-rose-400 hover:bg-rose-500/10 whitespace-nowrap transition"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        <div className="lg:col-span-9 min-w-0">{children}</div>
      </div>
    </div>
  );
}
