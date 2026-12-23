import { NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  getAuthenticatedProfile,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';

/**
 * Generates a short-lived signed URL for private submission files.
 * Enforces strict server-side authorization:
 * - Admin: any file
 * - Student: only files belonging to their team's submission
 * - Evaluator: only files for submissions assigned to them
 */
export async function GET(request: Request) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      { error: 'File storage requires live Supabase configuration.' },
      { status: 503 }
    );
  }

  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const fileId = searchParams.get('fileId');
  if (!fileId) {
    return NextResponse.json({ error: 'fileId is required' }, { status: 400 });
  }

  // Use the authenticated user's Supabase client (RLS already authorizes team members, assigned evaluators, and admins)
  const supabase = await createServerSupabaseClient();
  const { data: fileRecord, error: fileError } = await supabase
    .from('submission_files')
    .select('*, submissions!inner(id, team_id, submitted_by)')
    .eq('id', fileId)
    .single();

  if (fileError || !fileRecord) {
    return NextResponse.json({ error: 'File not found or unauthorized' }, { status: 404 });
  }

  const { data: signed, error: signError } = await supabase.storage
    .from('submissions')
    .createSignedUrl(fileRecord.file_path, 300);

  if (signError || !signed) {
    // Fallback to service-role client if available
    try {
      const adminClient = createAdminSupabaseClient();
      const { data: adminSigned, error: adminErr } = await adminClient.storage
        .from('submissions')
        .createSignedUrl(fileRecord.file_path, 300);
      if (!adminErr && adminSigned) {
        return NextResponse.json({
          signedUrl: adminSigned.signedUrl,
          fileName: fileRecord.file_name,
          mimeType: fileRecord.mime_type,
        });
      }
    } catch {
      // Ignore fallback failure
    }
    return NextResponse.json(
      { error: signError?.message ?? 'Failed to generate signed URL' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    signedUrl: signed.signedUrl,
    fileName: fileRecord.file_name,
    mimeType: fileRecord.mime_type,
  });
}
