'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Mail } from 'lucide-react';
import { forgotPasswordSchema } from '@/lib/validations';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import type { z } from 'zod';

type ForgotValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const supabaseReady = isSupabaseConfigured();
  const [msg, setMsg] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotPasswordSchema) });

  async function onSubmit(values: ForgotValues) {
    if (!supabaseReady) {
      setMsg('Password reset validated in Demo Mode. Connect Supabase Auth for live email reset links.');
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/login`,
    });
    if (error) {
      setMsg(error.message);
      return;
    }
    setMsg('If an account exists for that email, a password reset link has been sent.');
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16 sm:py-22">
      <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 sm:p-8">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF2A42]">
          ACCOUNT RECOVERY
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold text-white">Reset your password</h1>
        <p className="mt-2 text-xs text-[#9A9AA6]">
          Enter your registered email address and we will send a recovery link.
        </p>

        {msg && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200 flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{msg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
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
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FF2A42] hover:bg-[#C8192E] px-5 py-3 text-sm font-semibold text-white shadow-red-glow transition"
          >
            <Mail className="h-4 w-4" />
            {isSubmitting ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-[#9A9AA6]">
          <Link href="/login" className="text-[#FF2A42] hover:underline">
            Back to login
          </Link>
        </div>
      </div>
    </main>
  );
}
