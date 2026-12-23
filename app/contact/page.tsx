'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';
import { contactSchema } from '@/lib/validations';
import type { z } from 'zod';

type ContactValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [serverMsg, setServerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { subject: 'General Inquiry' },
  });

  async function onSubmit(values: ContactValues) {
    setServerMsg(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerMsg({ type: 'err', text: data.error ?? 'Failed to send message.' });
        return;
      }
      setServerMsg({ type: 'ok', text: data.message });
      reset();
    } catch {
      setServerMsg({ type: 'err', text: 'Network error while sending message.' });
    }
  }

  return (
    <main>
      <section className="starfield-bg border-b border-[#25252B] py-16">
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF2A42]">
            CONTACT ORGANIZERS
          </div>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-white">
            Let&apos;s talk innovation.
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[#9A9AA6]">
            Questions about eligibility, Stage 1 submissions, evaluator assignments, or the Gurugram Grand Finale? Reach out below.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">Contact Information</h2>
            <div className="flex items-start gap-3 text-xs sm:text-sm text-neutral-300">
              <Mail className="h-4 w-4 text-[#FF2A42] mt-0.5 shrink-0" />
              <div>
                <div className="font-medium text-white">Support Desk</div>
                <div className="text-[#9A9AA6]">Configurable via Admin Content Management</div>
              </div>
            </div>
            <div className="flex items-start gap-3 text-xs sm:text-sm text-neutral-300">
              <MapPin className="h-4 w-4 text-[#FF2A42] mt-0.5 shrink-0" />
              <div>
                <div className="font-medium text-white">Stage 2 Finale City</div>
                <div className="text-[#9A9AA6]">Gurugram, Haryana, India</div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="rounded-2xl border border-[#25252B] bg-[#111114] p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-display text-2xl font-bold text-white">Send a message</h2>

            {serverMsg && (
              <div
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
                  serverMsg.type === 'ok'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{serverMsg.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Your Name *</label>
                <input
                  {...register('name')}
                  placeholder="Full name"
                  className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
                />
                {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name.message}</p>}
              </div>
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
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Subject *</label>
              <select
                {...register('subject')}
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              >
                <option value="General Inquiry">General Inquiry</option>
                <option value="Registration & Team Support">Registration &amp; Team Support</option>
                <option value="Submission & Deck Upload">Submission &amp; Deck Upload</option>
                <option value="Gurugram Grand Finale">Gurugram Grand Finale</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9A9AA6] mb-1.5">Message *</label>
              <textarea
                {...register('message')}
                rows={4}
                placeholder="How can we help?"
                className="w-full rounded-xl border border-[#25252B] bg-[#08080A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2A42]"
              />
              {errors.message && <p className="mt-1 text-xs text-rose-400">{errors.message.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF2A42] hover:bg-[#C8192E] px-6 py-3 text-sm font-semibold text-white shadow-red-glow transition disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
