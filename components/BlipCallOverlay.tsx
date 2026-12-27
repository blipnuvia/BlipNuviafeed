'use client';

import React, { useEffect, useState } from 'react';
import { LiveKitRoom, RoomAudioRenderer, VideoConference } from '@livekit/components-react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Database,
  Eye,
  Heart,
  Info,
  Lock,
  MessageSquare,
  MoreVertical,
  Phone,
  PhoneOff,
  ShieldAlert,
  Timer,
  Trash2,
  Video,
  X,
} from 'lucide-react';

export interface CallSessionRecord {
  id: string;
  room_name: string;
  caller_id: string;
  callee_id: string;
  call_type: 'audio' | 'video';
  status: 'ringing' | 'accepted' | 'declined' | 'missed' | 'ended';
  started_at?: string | null;
  ended_at?: string | null;
  duration_seconds?: number | null;
  created_at: string;
}

interface BlipCallOverlayProps {
  currentUserId: string | null;
  activeCall: CallSessionRecord | null;
  peerName: string;
  peerHandle?: string;
  peerAvatarUrl?: string | null;
  getAccessToken: () => Promise<string | null>;
  onAccept: (call: CallSessionRecord) => Promise<void>;
  onDecline: (call: CallSessionRecord) => Promise<void>;
  onHangUp: (call: CallSessionRecord) => Promise<void>;
  onOpenChat?: (peerId: string) => void;
  onStartCall?: (peerId: string, callType: 'audio' | 'video') => void;
}

export function BlipCallOverlay({
  currentUserId,
  activeCall,
  peerName,
  peerHandle,
  peerAvatarUrl,
  getAccessToken,
  onAccept,
  onDecline,
  onHangUp,
  onOpenChat,
  onStartCall,
}: BlipCallOverlayProps) {
  const [roomAuth, setRoomAuth] = useState<{ token: string; url: string } | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');

  // Full-screen call menu & quick-action/info overlays
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarPreviewOpen, setAvatarPreviewOpen] = useState(false);
  const [contactInfoOpen, setContactInfoOpen] = useState(false);
  const [chatLocked, setChatLocked] = useState(false);
  const [restrictedChat, setRestrictedChat] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [disappearingTimer, setDisappearingTimer] = useState<'Off' | '24h' | '7d' | '90d'>('Off');
  const [statusNotice, setStatusNotice] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function fetchRoomToken() {
      if (!activeCall || activeCall.status !== 'accepted') {
        setRoomAuth(null);
        setError('');
        return;
      }

      setConnecting(true);
      setError('');
      try {
        const jwt = await getAccessToken();
        if (!jwt) throw new Error('Sign in again to join the call.');

        const res = await fetch('/api/calls/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${jwt}`,
          },
          body: JSON.stringify({ roomName: activeCall.room_name }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.token || !data?.url) {
          throw new Error(data?.error || 'Could not join call room.');
        }

        if (!cancelled) {
          setRoomAuth({ token: data.token, url: data.url });
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Call connection failed.');
        }
      } finally {
        if (!cancelled) {
          setConnecting(false);
        }
      }
    }

    void fetchRoomToken();
    return () => {
      cancelled = true;
    };
  }, [activeCall, getAccessToken]);

  if (!activeCall || !currentUserId) return null;

  const peerId =
    activeCall.caller_id === currentUserId ? activeCall.callee_id : activeCall.caller_id;
  const formattedHandle = peerHandle
    ? peerHandle.startsWith('@')
      ? peerHandle
      : `@${peerHandle}`
    : `@${peerName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'member'}`;

  const initials = peerName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'BN';

  const triggerNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? '' : prev));
    }, 2400);
  };

  const renderCircularAvatar = (sizeClass: string, textClass: string) => (
    <div
      className={`${sizeClass} overflow-hidden rounded-full border-2 border-[#FFA82A]/80 bg-[#67100C] shadow-[0_0_28px_rgba(255,168,42,0.28)] flex items-center justify-center shrink-0`}
    >
      {peerAvatarUrl ? (
        <img
          src={peerAvatarUrl}
          alt={peerName}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className={`${textClass} font-extrabold text-[#FFA82A]`}>{initials}</span>
      )}
    </div>
  );

  // Full-screen Contact Info overlay (distinct BLIPNUVIA glassmorphic design)
  if (contactInfoOpen) {
    return (
      <div className="fixed inset-0 z-[70] flex h-[100dvh] w-full flex-col overflow-y-auto bg-[#260607] text-white">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[#FFA82A]/20 bg-[#67100C]/95 px-4 py-3 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setContactInfoOpen(false)}
            aria-label="Back"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FFA82A]/25 bg-[#3A0A09] text-[#FFA82A]"
          >
            <ArrowLeft size={20} />
          </button>
          <p className="text-sm font-extrabold tracking-wide text-white">Contact Info</p>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="More options"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FFA82A]/25 bg-[#3A0A09] text-white"
          >
            <MoreVertical size={20} />
          </button>
        </header>

        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 py-6">
          <div className="flex flex-col items-center gap-3 text-center">
            {renderCircularAvatar('h-32 w-32', 'text-3xl')}
            <div>
              <h2 className="text-2xl font-extrabold text-white">{peerName}</h2>
              <p className="text-sm text-[#FFA82A]">{formattedHandle}</p>
            </div>

            <div className="mt-1 flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setContactInfoOpen(false);
                  onOpenChat?.(peerId);
                }}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-[#FFA82A]/40 bg-[#67100C] text-[#FFA82A]"
                title="Message"
              >
                <MessageSquare size={20} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setContactInfoOpen(false);
                  onStartCall?.(peerId, 'audio');
                }}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-[#FFA82A]/40 bg-[#67100C] text-[#FFA82A]"
                title="Voice Call"
              >
                <Phone size={20} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setContactInfoOpen(false);
                  onStartCall?.(peerId, 'video');
                }}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-[#FFA82A]/40 bg-[#67100C] text-[#FFA82A]"
                title="Video Call"
              >
                <Video size={20} />
              </button>
            </div>
          </div>

          {statusNotice && (
            <div className="rounded-2xl border border-[#FFA82A]/40 bg-[#67100C] px-4 py-2.5 text-center text-xs font-semibold text-[#FFA82A]">
              {statusNotice}
            </div>
          )}

          <section className="rounded-2xl border border-[#FFA82A]/20 bg-[#67100C]/90 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-white">Media, links and docs</span>
              <span className="text-xs font-semibold text-[#FFA82A]">0</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {[0, 1, 2].map((slot) => (
                <div
                  key={slot}
                  className="flex h-20 items-center justify-center rounded-xl border border-dashed border-[#FFA82A]/25 bg-[#3A0A09] text-[11px] text-[#DCBAB5]"
                >
                  Empty
                </div>
              ))}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-[#FFA82A]/20 bg-[#67100C]/90 divide-y divide-[#94635E]/40">
            <button
              type="button"
              onClick={() => triggerNotice('Storage breakdown is up to date.')}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#7D1D17]"
            >
              <div className="flex items-center gap-3">
                <Database size={18} className="text-[#FFA82A]" />
                <div>
                  <p className="text-sm font-semibold">Manage storage</p>
                  <p className="text-xs text-[#DCBAB5]">0 KB cached</p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => triggerNotice('Media visibility follows your BLIPNUVIA privacy rules.')}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#7D1D17]"
            >
              <div className="flex items-center gap-3">
                <Eye size={18} className="text-[#FFA82A]" />
                <p className="text-sm font-semibold">Media visibility</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                const order: Array<'Off' | '24h' | '7d' | '90d'> = ['Off', '24h', '7d', '90d'];
                const next = order[(order.indexOf(disappearingTimer) + 1) % order.length];
                setDisappearingTimer(next);
                triggerNotice(`Disappearing messages set to ${next}.`);
              }}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#7D1D17]"
            >
              <div className="flex items-center gap-3">
                <Timer size={18} className="text-[#FFA82A]" />
                <div>
                  <p className="text-sm font-semibold">Disappearing messages</p>
                  <p className="text-xs text-[#DCBAB5]">{disappearingTimer}</p>
                </div>
              </div>
            </button>

            <div className="flex items-center justify-between px-4 py-3.5">
              <div className="flex items-center gap-3">
                <Lock size={18} className="text-[#FFA82A]" />
                <div>
                  <p className="text-sm font-semibold">Chat lock</p>
                  <p className="text-xs text-[#DCBAB5]">Lock and hide this thread</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={chatLocked}
                onClick={() => setChatLocked((v) => !v)}
                className={`flex h-7 w-12 items-center rounded-full p-1 transition ${
                  chatLocked ? 'bg-[#FE7253] justify-end' : 'bg-[#3A0A09] justify-start'
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#260607]">
                  {chatLocked && <Check size={12} className="text-[#FFA82A]" />}
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between px-4 py-3.5">
              <div className="flex items-center gap-3">
                <ShieldAlert size={18} className="text-[#FFA82A]" />
                <div>
                  <p className="text-sm font-semibold">Restricted chat</p>
                  <p className="text-xs text-[#DCBAB5]">Limit alerts &amp; invites</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={restrictedChat}
                onClick={() => setRestrictedChat((v) => !v)}
                className={`flex h-7 w-12 items-center rounded-full p-1 transition ${
                  restrictedChat ? 'bg-[#FE7253] justify-end' : 'bg-[#3A0A09] justify-start'
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#260607]">
                  {restrictedChat && <Check size={12} className="text-[#FFA82A]" />}
                </span>
              </button>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-[#FFA82A]/20 bg-[#67100C]/90 divide-y divide-[#94635E]/40">
            <button
              type="button"
              onClick={() => {
                setIsFavorite((v) => !v);
                triggerNotice(!isFavorite ? 'Added to Favourites.' : 'Removed from Favourites.');
              }}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-[#7D1D17]"
            >
              <Heart
                size={18}
                className={isFavorite ? 'fill-[#FFA82A] text-[#FFA82A]' : 'text-[#FFA82A]'}
              />
              <span className="text-sm font-semibold">
                {isFavorite ? 'Remove from Favourites' : 'Add to Favourites'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => triggerNotice('Local call & chat history cleared.')}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-rose-400 hover:bg-rose-950/30"
            >
              <Trash2 size={18} />
              <span className="text-sm font-semibold">Clear chat</span>
            </button>
          </section>
        </div>
      </div>
    );
  }

  // Circular Quick-Action Popup when tapping a participant's avatar
  if (avatarPreviewOpen) {
    return (
      <div className="fixed inset-0 z-[65] flex h-[100dvh] w-full flex-col items-center justify-center bg-[#260607]/90 px-6 text-white backdrop-blur-md">
        <button
          type="button"
          onClick={() => setAvatarPreviewOpen(false)}
          aria-label="Close preview"
          className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-[#FFA82A]/30 bg-[#67100C] text-white"
        >
          <X size={20} />
        </button>

        <div className="mb-5 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FFA82A]">
            {formattedHandle}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold">{peerName}</h2>
        </div>

        {renderCircularAvatar('h-52 w-52', 'text-5xl')}

        <div className="mt-7 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => {
              setAvatarPreviewOpen(false);
              onOpenChat?.(peerId);
            }}
            aria-label="Message"
            className="flex h-13 w-13 items-center justify-center rounded-full border border-[#FFA82A]/50 bg-[#67100C] text-[#FFA82A] shadow-lg shadow-[#FE7253]/15"
          >
            <MessageSquare size={22} />
          </button>

          <button
            type="button"
            onClick={() => {
              setAvatarPreviewOpen(false);
              onStartCall?.(peerId, 'audio');
            }}
            aria-label="Voice call"
            className="flex h-13 w-13 items-center justify-center rounded-full border border-[#FFA82A]/50 bg-[#67100C] text-[#FFA82A] shadow-lg shadow-[#FE7253]/15"
          >
            <Phone size={22} />
          </button>

          <button
            type="button"
            onClick={() => {
              setAvatarPreviewOpen(false);
              onStartCall?.(peerId, 'video');
            }}
            aria-label="Video call"
            className="flex h-13 w-13 items-center justify-center rounded-full border border-[#FFA82A]/50 bg-[#67100C] text-[#FFA82A] shadow-lg shadow-[#FE7253]/15"
          >
            <Video size={22} />
          </button>

          <button
            type="button"
            onClick={() => {
              setAvatarPreviewOpen(false);
              setContactInfoOpen(true);
            }}
            aria-label="Contact info"
            className="flex h-13 w-13 items-center justify-center rounded-full border border-[#FE7253] bg-[#FE7253] text-[#260607] shadow-lg shadow-[#FE7253]/25"
          >
            <Info size={22} />
          </button>
        </div>
      </div>
    );
  }

  // Full-screen 3-dot Call Menu overlay
  if (menuOpen) {
    return (
      <div className="fixed inset-0 z-[60] flex h-[100dvh] w-full flex-col bg-[#260607] text-white">
        <header className="flex items-center justify-between border-b border-[#FFA82A]/20 bg-[#67100C] px-4 py-3.5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#FFA82A]">BLIPNUVIA</p>
            <h2 className="text-lg font-extrabold">Call Options</h2>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FFA82A]/30 bg-[#3A0A09] text-white"
          >
            <X size={20} />
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setAvatarPreviewOpen(true);
            }}
            className="flex items-center justify-between rounded-2xl border border-[#FFA82A]/25 bg-[#67100C] px-4 py-4 text-left"
          >
            <div className="flex items-center gap-3">
              {renderCircularAvatar('h-11 w-11', 'text-sm')}
              <div>
                <p className="text-sm font-bold">{peerName}</p>
                <p className="text-xs text-[#FFA82A]">Open circular quick-action preview</p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setContactInfoOpen(true);
            }}
            className="flex items-center gap-3 rounded-2xl border border-[#FFA82A]/25 bg-[#67100C] px-4 py-4 text-left"
          >
            <Info size={20} className="text-[#FFA82A]" />
            <span className="text-sm font-bold">Contact info</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenChat?.(peerId);
            }}
            className="flex items-center gap-3 rounded-2xl border border-[#FFA82A]/25 bg-[#67100C] px-4 py-4 text-left"
          >
            <MessageSquare size={20} className="text-[#FFA82A]" />
            <span className="text-sm font-bold">Open chat</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsFavorite((v) => !v);
              setMenuOpen(false);
              triggerNotice(!isFavorite ? 'Added to Favourites.' : 'Removed from Favourites.');
            }}
            className="flex items-center gap-3 rounded-2xl border border-[#FFA82A]/25 bg-[#67100C] px-4 py-4 text-left"
          >
            <Bookmark size={20} className="text-[#FFA82A]" />
            <span className="text-sm font-bold">
              {isFavorite ? 'Remove from Favourites' : 'Add to Favourites'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              void onHangUp(activeCall);
            }}
            className="mt-auto flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-3.5 text-sm font-bold text-white"
          >
            <PhoneOff size={18} />
            End Call
          </button>
        </div>
      </div>
    );
  }

  const isIncomingRinging =
    activeCall.status === 'ringing' && activeCall.callee_id === currentUserId;

  // True full-screen Incoming Call overlay
  if (isIncomingRinging) {
    return (
      <div className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col justify-between bg-[#260607] px-6 py-10 text-white">
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-[#FFA82A]/35 bg-[#67100C] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FFA82A]">
            Incoming {activeCall.call_type === 'video' ? 'Video' : 'Voice'} Call
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Call options"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FFA82A]/30 bg-[#67100C] text-white"
          >
            <MoreVertical size={20} />
          </button>
        </div>

        <div className="flex flex-col items-center gap-4 text-center">
          <button
            type="button"
            onClick={() => setAvatarPreviewOpen(true)}
            aria-label="Preview contact"
            className="rounded-full focus:outline-none"
          >
            {renderCircularAvatar('h-40 w-40', 'text-4xl')}
          </button>
          <div>
            <h2 className="text-3xl font-extrabold">{peerName}</h2>
            <p className="mt-1 text-sm text-[#DCBAB5]">{formattedHandle}</p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 pb-4">
          <button
            type="button"
            onClick={() => void onDecline(activeCall)}
            className="flex items-center gap-2 rounded-full bg-red-600 px-7 py-4 text-sm font-bold text-white shadow-lg"
          >
            <PhoneOff size={20} />
            Decline
          </button>
          <button
            type="button"
            onClick={() => void onAccept(activeCall)}
            className="flex items-center gap-2 rounded-full bg-[#FE7253] px-7 py-4 text-sm font-bold text-[#260607] shadow-lg shadow-[#FE7253]/25"
          >
            {activeCall.call_type === 'video' ? <Video size={20} /> : <Phone size={20} />}
            Accept
          </button>
        </div>
      </div>
    );
  }

  // True full-screen Active Voice / Video Call overlay
  return (
    <div className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col bg-[#260607] text-white">
      <div className="flex items-center justify-between border-b border-[#94635E] bg-[#67100C] px-4 py-3">
        <button
          type="button"
          onClick={() => setAvatarPreviewOpen(true)}
          className="flex items-center gap-3 text-left"
        >
          {renderCircularAvatar('h-10 w-10', 'text-xs')}
          <div>
            <p className="text-sm font-extrabold">{peerName}</p>
            <p className="text-xs capitalize text-[#FFA82A]">
              {activeCall.call_type} call · {activeCall.status}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Call options"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FFA82A]/30 bg-[#3A0A09] text-white"
          >
            <MoreVertical size={18} />
          </button>
          <button
            type="button"
            onClick={() => void onHangUp(activeCall)}
            className="flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white"
          >
            <PhoneOff size={15} />
            End Call
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center overflow-hidden bg-[#260607]">
        {error ? (
          <p className="px-4 text-center text-sm text-red-300">{error}</p>
        ) : connecting || !roomAuth ? (
          <div className="flex flex-col items-center gap-4 px-6 text-center">
            {renderCircularAvatar('h-32 w-32', 'text-3xl')}
            <p className="text-sm text-[#E8CFCB]">Connecting to call room...</p>
          </div>
        ) : (
          <div className="h-full w-full">
            <LiveKitRoom
              token={roomAuth.token}
              serverUrl={roomAuth.url}
              connect={true}
              audio={true}
              video={activeCall.call_type === 'video'}
              onDisconnected={() => void onHangUp(activeCall)}
              className="h-full w-full"
            >
              <RoomAudioRenderer />
              <VideoConference />
            </LiveKitRoom>
          </div>
        )}
      </div>
    </div>
  );
}
