import { NextResponse } from 'next/server';
import { contactSchema } from '@/lib/validations';
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid form data' },
        { status: 400 }
      );
    }

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({
        ok: true,
        mode: 'demo',
        message:
          'Message validated in demo mode. Connect Supabase to persist contact messages in PostgreSQL.',
      });
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from('contact_messages').insert({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: 'new',
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      mode: 'live',
      message: 'Thank you! Your message has been received by the organizing team.',
    });
  } catch {
    return NextResponse.json({ error: 'Unable to process contact request' }, { status: 500 });
  }
}
