import { NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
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

  const adminClient = createAdminSupabaseClient();
  const { data: fileRecord, error: fileError } = await adminClient
    .from('submission_files')
    .select('*, submissions!inner(id, team_id, submitted_by)')
    .eq('id', fileId)
    .single();

  if (fileError || !fileRecord) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }

  let authorized = auth.profile.role === 'admin';

  if (!authorized && auth.profile.role === 'student') {
    const submission = fileRecord.submissions as { id: string; team_id: string; submitted_by: string };
    if (submission.submitted_by === auth.userId) {
      authorized = true;
    } else {
      const { data: member } = await adminClient
        .from('team_members')
        .select('id')
        .eq('team_id', submission.team_id)
        .eq('user_id', auth.userId)
        .maybeSingle();
      if (member) authorized = true;
    }
  }

  if (!authorized && auth.profile.role === 'evaluator') {
    const { data: evaluator } = await adminClient
      .from('evaluators')
      .select('id')
      .eq('profile_id', auth.userId)
      .maybeSingle();

    if (evaluator) {
      const { data: assignment } = await adminClient
        .from('evaluator_assignments')
        .select('id')
        .eq('evaluator_id', evaluator.id)
        .eq('submission_id', fileRecord.submission_id)
        .maybeSingle();
      if (assignment) authorized = true;
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: signed, error: signError } = await adminClient.storage
    .from('submissions')
    .createSignedUrl(fileRecord.file_path, 300); // 5-minute private signed URL

  if (signError || !signed) {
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
