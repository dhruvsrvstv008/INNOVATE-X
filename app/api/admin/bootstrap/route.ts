import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createAdminSupabaseClient,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';

const bootstrapSchema = z.object({
  secret: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(10),
  full_name: z.string().min(2),
});

/**
 * Secure initial admin bootstrap endpoint.
 * Requires ADMIN_BOOTSTRAP_SECRET and SUPABASE_SERVICE_ROLE_KEY on the server,
 * and refuses to run if an admin already exists.
 */
export async function POST(request: Request) {
  if (!isSupabaseServerConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: 'Supabase server credentials are not configured.' },
      { status: 503 }
    );
  }

  const configuredSecret = process.env.ADMIN_BOOTSTRAP_SECRET;
  if (!configuredSecret) {
    return NextResponse.json(
      { error: 'ADMIN_BOOTSTRAP_SECRET is not configured on the server.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = bootstrapSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid payload' },
        { status: 400 }
      );
    }

    if (parsed.data.secret !== configuredSecret) {
      return NextResponse.json({ error: 'Invalid bootstrap secret.' }, { status: 403 });
    }

    const adminClient = createAdminSupabaseClient();

    // Prevent creating additional admins through bootstrap once an admin exists
    const { count } = await adminClient
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'admin');

    if ((count ?? 0) > 0) {
      return NextResponse.json(
        { error: 'An admin account already exists. Use the Admin Portal to manage roles.' },
        { status: 409 }
      );
    }

    const { data: created, error: createError } =
      await adminClient.auth.admin.createUser({
        email: parsed.data.email,
        password: parsed.data.password,
        email_confirm: true,
        user_metadata: {
          full_name: parsed.data.full_name,
        },
      });

    if (createError || !created.user) {
      return NextResponse.json(
        { error: createError?.message ?? 'Failed to create admin user' },
        { status: 500 }
      );
    }

    // Explicitly promote profile to admin via service role
    const { error: updateError } = await adminClient
      .from('profiles')
      .update({
        role: 'admin',
        full_name: parsed.data.full_name,
        profile_completed: true,
      })
      .eq('id', created.user.id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      message: 'Initial admin account created securely.',
      admin_id: created.user.id,
    });
  } catch {
    return NextResponse.json({ error: 'Bootstrap failed' }, { status: 500 });
  }
}
