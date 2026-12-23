'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export function HeroRegisterButton() {
  const supabaseReady = isSupabaseConfigured();
  const [target, setTarget] = useState<{ href: string; label: string }>({
    href: '/register',
    label: 'Register Now →',
  });

  useEffect(() => {
    if (!supabaseReady) return;
    const supabase = createClient();

    async function check() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setTarget({ href: '/register', label: 'Register Now →' });
        return;
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();
      const role = profile?.role ?? 'student';
      const href = role === 'admin' ? '/admin' : role === 'evaluator' ? '/evaluator' : '/student';
      setTarget({ href, label: 'Go to Dashboard →' });
    }

    check();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => check());

    return () => subscription.unsubscribe();
  }, [supabaseReady]);

  return (
    <Link
      href={target.href}
      className="px-7 py-3.5 rounded-full bg-white text-[#C8192E] hover:bg-neutral-100 font-semibold text-sm shadow-[0_0_40px_rgba(255,42,66,0.4)] transition"
    >
      {target.label}
    </Link>
  );
}
