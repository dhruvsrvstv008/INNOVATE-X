'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowUpRight, Lock, ShieldAlert } from 'lucide-react';
import { GoogleAuthButton } from '@/components/GoogleAuthButton';
import { loginSchema } from '@/lib/validations';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import type { z } from 'zod';

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const supabaseReady = isSupabaseConfigured();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [demoRole, setDemoRole] = useState<'student' | 'evaluator' | 'admin'>('student');

  useEffect(() => {
    if (!supabaseReady) return;
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();
      const role = profile?.role ?? 'student';
      router.replace(role === 'admin' ? '/admin' : role === 'evaluator' ? '/evaluator' : '/student');
    });
  }, [supabaseReady, router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginValues) {
    setErrorMsg(null);
    if (!supabaseReady) {
      router.push(`/${demoRole}`);
      return;
    }

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error || !data.user) {
        setErrorMsg(error?.message ?? 'Invalid email or password.');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();

      const role = profile?.role ?? 'student';
      router.push(role === 'admin' ? '/admin' : role === 'evaluator' ? '/evaluator' : '/student');
      router.refresh();
    } catch {
      setErrorMsg('Unable to sign in. Please try again.');
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16 sm:py-22">
      <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 sm:p-8 shadow-2xl">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF2A42]">
          PORTAL ACCESS
        </div>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
          Sign in to INNOVATE X
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-[#9A9AA6]">
          Access your Student, Evaluator, or Admin workspace. Role permissions are enforced server-side.
        </p>

        {!supabaseReady && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
            <div>
              <strong>Demo Preview Mode:</strong> Supabase credentials are not configured in{' '}
              <code>.env.local</code>. Choose a portal below to preview the UI.
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-6 space-y-4">
          <GoogleAuthButton label="Continue with Google" />
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#25252B]" />
            <span className="mx-3 shrink-0 text-[11px] uppercase tracking-wider text-[#9A9AA6]">
              or sign in with email
            </span>
            <div className="flex-grow border-t border-[#25252B]" />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          {!supabaseReady && (
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">
                Preview Portal Role (Demo Only)
              </label>
              <select
                value={demoRole}
                onChange={(e) => setDemoRole(e.target.value as 'student' | 'evaluator' | 'admin')}
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              >
                <option value="student">Student Dashboard</option>
                <option value="evaluator">Evaluator Portal</option>
                <option value="admin">Admin Control Center</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Email Address</label>
            <input
              {...register('email')}
              type="email"
              placeholder="name@college.edu"
              className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-[#9A9AA6]">Password</label>
              <Link href="/forgot-password" className="text-[11px] text-[#FF2A42] hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              {...register('password')}
              type="password"
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FF2A42] hover:bg-[#C8192E] px-5 py-3 text-sm font-semibold text-white shadow-red-glow transition disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            {isSubmitting ? 'Signing in...' : 'Continue to Portal'}
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 border-t border-[#25252B] pt-4 text-center text-xs text-[#9A9AA6]">
          New student participant?{' '}
          <Link href="/register" className="font-semibold text-[#FF2A42] hover:underline">
            Create student account
          </Link>
        </div>
      </div>
    </main>
  );
}
