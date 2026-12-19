'use client';

import React, { useEffect, useState, useCallback } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { LiveKitRoom, RoomAudioRenderer, VideoConference } from '@livekit/components-react';
import {
  X,
  MessageSquare,
  HelpCircle,
  BarChart3,
  UserPlus,
  Send,
  ShieldCheck,
  Radio,
} from 'lucide-react';
import type {
  LiveComment,
  LiveGuest,
  LivePoll,
  LiveQuestion,
  LiveSession,
} from '@/lib/live/types';
import {
  endLiveSession,
  fetchLiveToken,
  postLiveComment,
  postLiveQuestion,
  recordLiveConsent,
  requestOrInviteGuest,
  updateGuestStatus,
  voteLivePoll,
} from '@/lib/live/client';

interface LiveRoomOverlayProps {
  supabase: SupabaseClient;
  currentUserId: string;
  session: LiveSession;
  getAccessToken: () => Promise<string | null>;
  onClose: () => void;
}

type ActiveTab = 'chat' | 'qa' | 'polls' | 'guests';

export function LiveRoomOverlay({
  supabase,
  currentUserId,
  session,
  getAccessToken,
  onClose,
}: LiveRoomOverlayProps) {
  const isHost = session.host_id === currentUserId;

  const [roomAuth, setRoomAuth] = useState<{
    token: string;
    url: string;
    canPublish: boolean;
    role: 'host' | 'guest' | 'viewer';
  } | null>(null);
  const [connecting, setConnecting] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [comments, setComments] = useState<LiveComment[]>([]);
  const [questions, setQuestions] = useState<LiveQuestion[]>([]);
  const [polls, setPolls] = useState<LivePoll[]>([]);
  const [guests, setGuests] = useState<LiveGuest[]>([]);
  const [myVotes, setMyVotes] = useState<Record<string, string>>({});

  const [commentText, setCommentText] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [sending, setSending] = useState(false);

  const [consentPromptOpen, setConsentPromptOpen] = useState(false);
  const [pendingGuestRecord, setPendingGuestRecord] = useState<LiveGuest | null>(null);

  const connectToRoom = useCallback(async () => {
    setConnecting(true);
    setError('');
    try {
      const jwt = await getAccessToken();
      if (!jwt) throw new Error('Sign in again to join this LIVE.');
      const auth = await fetchLiveToken(session.id, jwt);
      setRoomAuth({
        token: auth.token,
        url: auth.url,
        canPublish: auth.canPublish,
        role: auth.role,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not connect to LIVE.');
    } finally {
      setConnecting(false);
    }
  }, [getAccessToken, session.id]);

  useEffect(() => {
    void connectToRoom();
  }, [connectToRoom]);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      const [cRes, qRes, pRes, gRes] = await Promise.all([
        supabase
          .from('live_comments')
          .select('*')
          .eq('session_id', session.id)
          .eq('status', 'visible')
          .order('created_at', { ascending: true })
          .limit(100),
        supabase
          .from('live_questions')
          .select('*')
          .eq('session_id', session.id)
          .neq('status', 'hidden')
          .order('is_pinned', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('live_polls')
          .select('*')
          .eq('session_id', session.id)
          .order('created_at', { ascending: false })
          .limit(20),
        supabase
          .from('live_guests')
          .select('*')
          .eq('session_id', session.id)
          .order('requested_at', { ascending: false }),
      ]);

      if (!active) return;
      if (cRes.data) setComments(cRes.data as LiveComment[]);
      if (qRes.data) setQuestions(qRes.data as LiveQuestion[]);
      if (pRes.data) setPolls(pRes.data as LivePoll[]);
      if (gRes.data) setGuests(gRes.data as LiveGuest[]);
    }

    void loadInitial();

    const channel = supabase
      .channel(`live_room_${session.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'live_comments', filter: `session_id=eq.${session.id}` },
        (payload) => {
          const next = payload.new as LiveComment;
          if (next.status === 'visible') {
            setComments((prev) => (prev.some((c) => c.id === next.id) ? prev : [...prev, next]));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'live_questions', filter: `session_id=eq.${session.id}` },
        (payload) => {
          const next = payload.new as LiveQuestion;
          setQuestions((prev) => {
            const filtered = prev.filter((q) => q.id !== next.id);
            if (next.status === 'hidden') return filtered;
            return [next, ...filtered];
          });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'live_polls', filter: `session_id=eq.${session.id}` },
        (payload) => {
          const next = payload.new as LivePoll;
          setPolls((prev) => [next, ...prev.filter((p) => p.id !== next.id)]);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'live_guests', filter: `session_id=eq.${session.id}` },
        (payload) => {
          const next = payload.new as LiveGuest;
          setGuests((prev) => [next, ...prev.filter((g) => g.id !== next.id)]);
          if (next.user_id === currentUserId && next.status === 'approved') {
            if (session.recording_enabled) {
              setPendingGuestRecord(next);
              setConsentPromptOpen(true);
            } else {
              void connectToRoom();
            }
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [supabase, session.id, session.recording_enabled, currentUserId, connectToRoom]);

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || sending) return;
    setSending(true);
    try {
      await postLiveComment(supabase, session.id, currentUserId, commentText);
      setCommentText('');
    } finally {
      setSending(false);
    }
  };

  const handleSendQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim() || sending) return;
    setSending(true);
    try {
      await postLiveQuestion(supabase, session.id, currentUserId, questionText);
      setQuestionText('');
    } finally {
      setSending(false);
    }
  };

  const handleVote = async (pollId: string, choiceKey: string) => {
    try {
      const receipt = await voteLivePoll(supabase, pollId, choiceKey);
      setMyVotes((prev) => ({ ...prev, [pollId]: receipt.choice_key }));
    } catch {
      // handled silently if poll closed
    }
  };

  const handleRequestToJoin = async () => {
    await requestOrInviteGuest(supabase, {
      sessionId: session.id,
      userId: currentUserId,
      status: 'requested',
    });
  };

  const handleGrantConsent = async (granted: boolean) => {
    if (!pendingGuestRecord) return;
    await recordLiveConsent(supabase, {
      sessionId: session.id,
      userId: currentUserId,
      guestId: pendingGuestRecord.id,
      consentType: 'live_recording',
      consentStatus: granted ? 'granted' : 'declined',
    });
    setConsentPromptOpen(false);
    if (granted) {
      await updateGuestStatus(supabase, pendingGuestRecord.id, 'active');
      await connectToRoom();
    } else {
      await updateGuestStatus(supabase, pendingGuestRecord.id, 'declined');
    }
    setPendingGuestRecord(null);
  };

  const handleEndOrLeave = async () => {
    if (isHost) {
      await endLiveSession(supabase, session.id);
    }
    onClose();
  };

  const myGuest = guests.find((g) => g.user_id === currentUserId);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#03090D] text-white">
      <div className="flex items-center justify-between border-b border-[#124D60] bg-[#071923] px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
              <Radio size={10} /> LIVE
            </span>
            <p className="truncate text-sm font-extrabold">{session.title}</p>
          </div>
          <p className="text-[11px] text-[#00E5FF]">
            {session.visibility.replace('_', ' ')} · {roomAuth?.role ?? 'joining'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleEndOrLeave()}
          className="flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-2 text-xs font-bold text-white"
        >
          <X size={14} />
          {isHost ? 'End LIVE' : 'Leave'}
        </button>
      </div>

      <div className="relative h-[46vh] w-full bg-black">
        {error ? (
          <div className="flex h-full items-center justify-center p-4 text-center text-sm text-red-300">
            {error}
          </div>
        ) : connecting || !roomAuth ? (
          <div className="flex h-full items-center justify-center text-sm text-[#B8C4CC]">
            Connecting to BLIPNUVIA LIVE...
          </div>
        ) : (
          <LiveKitRoom
            token={roomAuth.token}
            serverUrl={roomAuth.url}
            connect={true}
            audio={roomAuth.canPublish}
            video={roomAuth.canPublish}
            className="h-full w-full"
          >
            <RoomAudioRenderer />
            <VideoConference />
          </LiveKitRoom>
        )}
      </div>

      <div className="flex border-b border-[#124D60] bg-[#071923] text-xs font-bold">
        {(
          [
            { id: 'chat', label: 'Chat', icon: MessageSquare },
            { id: 'qa', label: 'Q&A', icon: HelpCircle },
            { id: 'polls', label: 'Polls', icon: BarChart3 },
            { id: 'guests', label: 'Guests', icon: UserPlus },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 ${
              activeTab === id
                ? 'border-b-2 border-[#00E5FF] text-[#00E5FF]'
                : 'text-[#B8C4CC]'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-1 flex-col overflow-hidden bg-[#03090D] p-3">
        {activeTab === 'chat' && (
          <>
            <div className="flex-1 space-y-2 overflow-y-auto pb-2">
              {comments.length === 0 ? (
                <p className="text-center text-xs text-[#6E8594]">No comments yet. Say hi!</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="rounded-xl bg-[#071923] px-3 py-2 text-xs">
                    <span className="text-[#B8C4CC]">{c.body}</span>
                  </div>
                ))
              )}
            </div>
            {session.comments_enabled && (
              <form onSubmit={handleSendComment} className="flex gap-2 pt-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 rounded-full border border-[#124D60] bg-[#071923] px-4 py-2 text-xs text-white outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00E5FF] text-[#001116]"
                >
                  <Send size={14} />
                </button>
              </form>
            )}
          </>
        )}

        {activeTab === 'qa' && (
          <>
            <div className="flex-1 space-y-2 overflow-y-auto pb-2">
              {questions.length === 0 ? (
                <p className="text-center text-xs text-[#6E8594]">No questions yet.</p>
              ) : (
                questions.map((q) => (
                  <div key={q.id} className="rounded-xl border border-[#124D60] bg-[#071923] p-3 text-xs">
                    <p>{q.question}</p>
                    <p className="mt-1 text-[10px] uppercase text-[#00E5FF]">{q.status}</p>
                  </div>
                ))
              )}
            </div>
            {session.questions_enabled && (
              <form onSubmit={handleSendQuestion} className="flex gap-2 pt-2">
                <input
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Ask the host a question..."
                  className="flex-1 rounded-full border border-[#124D60] bg-[#071923] px-4 py-2 text-xs text-white outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00E5FF] text-[#001116]"
                >
                  <Send size={14} />
                </button>
              </form>
            )}
          </>
        )}

        {activeTab === 'polls' && (
          <div className="flex-1 space-y-3 overflow-y-auto">
            {polls.length === 0 ? (
              <p className="text-center text-xs text-[#6E8594]">No polls active.</p>
            ) : (
              polls.map((poll) => (
                <div key={poll.id} className="rounded-xl border border-[#124D60] bg-[#071923] p-3">
                  <p className="text-xs font-bold">{poll.question}</p>
                  <div className="mt-2 space-y-1.5">
                    {poll.options.map((opt) => {
                      const selected = myVotes[poll.id] === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => void handleVote(poll.id, opt.key)}
                          className={`w-full rounded-lg border px-3 py-2 text-left text-xs ${
                            selected
                              ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]'
                              : 'border-[#124D60] text-[#B8C4CC]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'guests' && (
          <div className="flex-1 space-y-3 overflow-y-auto">
            {!isHost && !myGuest && (
              <button
                type="button"
                onClick={() => void handleRequestToJoin()}
                className="w-full rounded-full bg-[#00E5FF] py-2.5 text-xs font-bold text-[#001116]"
              >
                Request to Join Stage
              </button>
            )}
            {guests.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between rounded-xl border border-[#124D60] bg-[#071923] p-3 text-xs"
              >
                <div>
                  <p className="font-bold">Guest {g.user_id.slice(0, 8)}</p>
                  <p className="text-[10px] uppercase text-[#00E5FF]">{g.status}</p>
                </div>
                {isHost && g.status === 'requested' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void updateGuestStatus(supabase, g.id, 'approved')}
                      className="rounded-full bg-[#00E5FF] px-3 py-1 text-[11px] font-bold text-[#001116]"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateGuestStatus(supabase, g.id, 'declined')}
                      className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold text-white"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {consentPromptOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#00E5FF]/40 bg-[#071923] p-5 text-center space-y-4">
            <ShieldCheck className="mx-auto text-[#00E5FF]" size={32} />
            <h3 className="text-base font-extrabold">Recording Consent</h3>
            <p className="text-xs text-[#B8C4CC]">
              This LIVE session may be recorded for replay. Do you consent to your video and audio being included?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => void handleGrantConsent(false)}
                className="flex-1 rounded-full bg-red-600 py-2.5 text-xs font-bold text-white"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => void handleGrantConsent(true)}
                className="flex-1 rounded-full bg-[#00E5FF] py-2.5 text-xs font-bold text-[#001116]"
              >
                I Consent
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
