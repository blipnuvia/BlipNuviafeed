import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  LiveComment,
  LiveConsentStatus,
  LiveConsentType,
  LiveGuest,
  LivePoll,
  LivePollOption,
  LiveQuestion,
  LiveSession,
  LiveVisibility,
} from './types';

export interface LiveTokenResponse {
  token: string;
  url: string;
  role: 'host' | 'guest' | 'viewer';
  canPublish: boolean;
  roomName: string;
}

export async function fetchLiveToken(
  sessionId: string,
  jwt: string
): Promise<LiveTokenResponse> {
  const res = await fetch('/api/live/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${jwt}`,
    },
    body: JSON.stringify({ sessionId }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.token || !data?.url) {
    throw new Error(data?.error || 'Could not join LIVE room.');
  }
  return data as LiveTokenResponse;
}

export async function createLiveSession(
  supabase: SupabaseClient,
  input: {
    hostId: string;
    title: string;
    description?: string;
    category?: string;
    visibility: LiveVisibility;
    recordingEnabled?: boolean;
    commentsEnabled?: boolean;
    questionsEnabled?: boolean;
    scheduledFor?: string | null;
    selectedUserIds?: string[];
  }
): Promise<LiveSession> {
  const roomSuffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const providerRoomName = `live_${input.hostId.slice(0, 8)}_${roomSuffix}`;

  const { data: session, error } = await supabase
    .from('live_sessions')
    .insert({
      host_id: input.hostId,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      category: input.category?.trim() || null,
      visibility: input.visibility,
      status: input.scheduledFor ? 'preparing' : 'live',
      streaming_provider: 'livekit',
      provider_room_name: providerRoomName,
      recording_enabled: Boolean(input.recordingEnabled),
      comments_enabled: input.commentsEnabled ?? true,
      questions_enabled: input.questionsEnabled ?? true,
      scheduled_for: input.scheduledFor ?? null,
      started_at: input.scheduledFor ? null : new Date().toISOString(),
    })
    .select('*')
    .single();

  if (error || !session) {
    throw new Error(error?.message || 'Failed to create LIVE session.');
  }

  if (input.visibility === 'SELECTED_AUDIENCE' && input.selectedUserIds?.length) {
    const rows = Array.from(new Set(input.selectedUserIds))
      .filter((uid) => uid !== input.hostId)
      .map((userId) => ({
        session_id: session.id,
        user_id: userId,
        added_by: input.hostId,
      }));

    if (rows.length > 0) {
      const { error: audErr } = await supabase.from('live_session_audience').insert(rows);
      if (audErr) throw new Error(audErr.message);
    }
  }

  await supabase
    .from('live_session_analytics')
    .upsert({ session_id: session.id }, { onConflict: 'session_id' });

  return session as LiveSession;
}

export async function endLiveSession(
  supabase: SupabaseClient,
  sessionId: string
): Promise<void> {
  const now = new Date().toISOString();
  const { error } = await supabase
    .from('live_sessions')
    .update({ status: 'ended', ended_at: now, updated_at: now })
    .eq('id', sessionId);

  if (error) throw new Error(error.message);
}

export async function requestOrInviteGuest(
  supabase: SupabaseClient,
  input: {
    sessionId: string;
    userId: string;
    role?: 'guest' | 'cohost';
    status: 'requested' | 'invited';
    invitedBy?: string | null;
  }
): Promise<LiveGuest> {
  const { data, error } = await supabase
    .from('live_guests')
    .upsert(
      {
        session_id: input.sessionId,
        user_id: input.userId,
        role: input.role ?? 'guest',
        status: input.status,
        invited_by: input.invitedBy ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'session_id,user_id' }
    )
    .select('*')
    .single();

  if (error || !data) throw new Error(error?.message || 'Guest update failed.');
  return data as LiveGuest;
}

export async function updateGuestStatus(
  supabase: SupabaseClient,
  guestId: string,
  status: LiveGuest['status']
): Promise<void> {
  const patch: Record<string, unknown> = {
    status,
    updated_at: new Date().toISOString(),
  };
  if (status === 'approved' || status === 'declined') {
    patch.responded_at = new Date().toISOString();
  }
  if (status === 'active') {
    patch.joined_at = new Date().toISOString();
  }
  if (status === 'left' || status === 'removed') {
    patch.left_at = new Date().toISOString();
  }

  const { error } = await supabase.from('live_guests').update(patch).eq('id', guestId);
  if (error) throw new Error(error.message);
}

export async function recordLiveConsent(
  supabase: SupabaseClient,
  input: {
    sessionId: string;
    userId: string;
    guestId?: string | null;
    consentType: LiveConsentType;
    consentStatus: LiveConsentStatus;
    metadata?: Record<string, unknown>;
  }
): Promise<void> {
  const { error } = await supabase.from('live_consents').insert({
    session_id: input.sessionId,
    user_id: input.userId,
    guest_id: input.guestId ?? null,
    consent_type: input.consentType,
    consent_status: input.consentStatus,
    consent_version: 'live-replay-v1.0',
    metadata: input.metadata ?? {},
  });
  if (error) throw new Error(error.message);
}

export async function postLiveComment(
  supabase: SupabaseClient,
  sessionId: string,
  userId: string,
  body: string
): Promise<LiveComment> {
  const { data, error } = await supabase
    .from('live_comments')
    .insert({ session_id: sessionId, user_id: userId, body: body.trim() })
    .select('*')
    .single();
  if (error || !data) throw new Error(error?.message || 'Could not post comment.');
  return data as LiveComment;
}

export async function postLiveQuestion(
  supabase: SupabaseClient,
  sessionId: string,
  userId: string,
  question: string
): Promise<LiveQuestion> {
  const { data, error } = await supabase
    .from('live_questions')
    .insert({ session_id: sessionId, user_id: userId, question: question.trim() })
    .select('*')
    .single();
  if (error || !data) throw new Error(error?.message || 'Could not submit question.');
  return data as LiveQuestion;
}

export async function createLivePoll(
  supabase: SupabaseClient,
  input: {
    sessionId: string;
    createdBy: string;
    question: string;
    options: LivePollOption[];
    closesAt?: string | null;
  }
): Promise<LivePoll> {
  const { data, error } = await supabase
    .from('live_polls')
    .insert({
      session_id: input.sessionId,
      created_by: input.createdBy,
      question: input.question.trim(),
      options: input.options,
      status: 'open',
      closes_at: input.closesAt ?? null,
    })
    .select('*')
    .single();
  if (error || !data) throw new Error(error?.message || 'Could not create poll.');
  return data as LivePoll;
}

export async function voteLivePoll(
  supabase: SupabaseClient,
  pollId: string,
  choiceKey: string
): Promise<{ poll_id: string; choice_key: string; updated_at: string }> {
  const { data, error } = await supabase.rpc('cast_live_poll_vote', {
    p_poll_id: pollId,
    p_choice_key: choiceKey,
  });
  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw new Error('Vote did not return a receipt.');
  return row;
}
