import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createAdminSupabaseClient,
  isSupabaseServerConfigured,
  requireRole,
} from '@/lib/supabase/server';

const createEvaluatorSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  display_name: z.string().min(2),
  designation: z.string().min(2),
  organization: z.string().min(2),
  expertise: z.array(z.string()).min(1),
});

/**
 * POST /api/admin/evaluators
 * Allows an authenticated Admin to provision a new Evaluator account securely.
 */
export async function POST(request: Request) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  let auth;
  try {
    auth = await requireRole(['admin']);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'UNAUTHORIZED';
    return NextResponse.json({ error: msg }, { status: msg === 'FORBIDDEN' ? 403 : 401 });
  }

  try {
    const body = await request.json();
    const parsed = createEvaluatorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid evaluator payload' },
        { status: 400 }
      );
    }

    const adminClient = createAdminSupabaseClient();
    const { data: userRes, error: userErr } = await adminClient.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: { full_name: parsed.data.display_name },
    });

    if (userErr || !userRes.user) {
      return NextResponse.json(
        { error: userErr?.message ?? 'Failed to create evaluator user' },
        { status: 500 }
      );
    }

    await adminClient
      .from('profiles')
      .update({
        role: 'evaluator',
        full_name: parsed.data.display_name,
        profile_completed: true,
      })
      .eq('id', userRes.user.id);

    const { data: evaluator, error: evalErr } = await adminClient
      .from('evaluators')
      .insert({
        profile_id: userRes.user.id,
        display_name: parsed.data.display_name,
        designation: parsed.data.designation,
        organization: parsed.data.organization,
        expertise: parsed.data.expertise,
        is_sample_profile: false,
      })
      .select('*')
      .single();

    if (evalErr) {
      return NextResponse.json({ error: evalErr.message }, { status: 500 });
    }

    await adminClient.from('admin_activity_logs').insert({
      admin_id: auth.userId,
      action: 'create_evaluator',
      entity_type: 'evaluators',
      entity_id: evaluator.id,
      details: { email: parsed.data.email },
    });

    return NextResponse.json({ ok: true, evaluator });
  } catch {
    return NextResponse.json({ error: 'Unable to create evaluator' }, { status: 500 });
  }
}
