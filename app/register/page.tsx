'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowUpRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { GoogleAuthButton } from '@/components/GoogleAuthButton';
import { registerSchema } from '@/lib/validations';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import type { z } from 'zod';

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const supabaseReady = isSupabaseConfigured();
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(values: RegisterValues) {
    setStatus(null);

    if (!supabaseReady) {
      setStatus({
        type: 'ok',
        text: 'Registration form validated in Demo Mode. Connect Supabase in .env.local to enable live email verification and PostgreSQL persistence.',
      });
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            full_name: values.full_name,
            college: values.college,
            course: values.course,
            year_of_study: values.year_of_study,
            phone: values.phone,
          },
        },
      });

      if (error) {
        setStatus({ type: 'err', text: error.message });
        return;
      }

      setStatus({
        type: 'ok',
        text: 'Account created! Please check your email inbox to verify your address before logging in.',
      });
      reset();
    } catch {
      setStatus({ type: 'err', text: 'Registration failed. Please try again.' });
    }
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-14 sm:py-20">
      <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 sm:p-8 shadow-2xl">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF2A42]">
          STUDENT REGISTRATION
        </div>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
          Create your INNOVATE X account
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-[#9A9AA6]">
          Register as a college student. After signing in, you can form or join a team and submit your innovation proposal.
        </p>

        {!supabaseReady && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex items-start gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
            <span>Demo Mode: Form validation is active; live signup requires Supabase credentials.</span>
          </div>
        )}

        {status && (
          <div
            className={`mt-4 rounded-xl border p-3.5 text-xs flex items-start gap-2 ${
              status.type === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
            }`}
          >
            {status.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span>{status.text}</span>
          </div>
        )}

        <div className="mt-6 space-y-4">
          <GoogleAuthButton label="Sign up with Google" />
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#25252B]" />
            <span className="mx-3 shrink-0 text-[11px] uppercase tracking-wider text-[#9A9AA6]">
              or register with email
            </span>
            <div className="flex-grow border-t border-[#25252B]" />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Full Name *</label>
            <input
              {...register('full_name')}
              placeholder="Your full name"
              className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
            />
            {errors.full_name && <p className="mt-1 text-xs text-rose-400">{errors.full_name.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">College / Institution *</label>
            <input
              {...register('college')}
              placeholder="Institution name"
              className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
            />
            {errors.college && <p className="mt-1 text-xs text-rose-400">{errors.college.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Course / Degree *</label>
              <input
                {...register('course')}
                placeholder="e.g. B.Tech CSE"
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
              {errors.course && <p className="mt-1 text-xs text-rose-400">{errors.course.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Year of Study *</label>
              <select
                {...register('year_of_study')}
                defaultValue=""
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              >
                <option value="" disabled>Select year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
              {errors.year_of_study && (
                <p className="mt-1 text-xs text-rose-400">{errors.year_of_study.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Email Address *</label>
              <input
                {...register('email')}
                type="email"
                placeholder="you@college.edu"
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Phone Number *</label>
              <input
                {...register('phone')}
                type="tel"
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
              {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Password (min 8 chars) *</label>
            <input
              {...register('password')}
              type="password"
              placeholder="Create a strong password"
              className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
            />
            {errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              {...register('eligibility_confirmed')}
              className="mt-0.5 accent-[#FF2A42]"
            />
            <span>
              I confirm that I am an eligible college student and accept the{' '}
              <Link href="/terms" className="text-[#FF2A42] underline">
                Terms, Eligibility Rules, and Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.eligibility_confirmed && (
            <p className="text-xs text-rose-400">{errors.eligibility_confirmed.message}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FF2A42] hover:bg-[#C8192E] px-5 py-3 text-sm font-semibold text-white shadow-red-glow transition disabled:opacity-50"
          >
            {isSubmitting ? 'Creating account...' : 'Create Student Account'}
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 border-t border-[#25252B] pt-4 text-center text-xs text-[#9A9AA6]">
          Already registered?{' '}
          <Link href="/login" className="font-semibold text-[#FF2A42] hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </main>
  );
}
