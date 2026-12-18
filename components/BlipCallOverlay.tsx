'use client';

import React, { useEffect, useState } from 'react';
import { LiveKitRoom, RoomAudioRenderer, VideoConference } from '@livekit/components-react';
import { Phone, PhoneOff, Video } from 'lucide-react';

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
  getAccessToken: () => Promise<string | null>;
  onAccept: (call: CallSessionRecord) => Promise<void>;
  onDecline: (call: CallSessionRecord) => Promise<void>;
  onHangUp: (call: CallSessionRecord) => Promise<void>;
}

export function BlipCallOverlay({
  currentUserId,
  activeCall,
  peerName,
  getAccessToken,
  onAccept,
  onDecline,
  onHangUp,
}: BlipCallOverlayProps) {
  const [roomAuth, setRoomAuth] = useState<{ token: string; url: string } | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');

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

  const isIncomingRinging =
    activeCall.status === 'ringing' && activeCall.callee_id === currentUserId;

  if (isIncomingRinging) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
        <div className="w-full max-w-sm rounded-3xl border border-[#00E5FF]/40 bg-[#071923] p-6 text-center text-white shadow-2xl space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#00E5FF]/15 text-[#00E5FF]">
            {activeCall.call_type === 'video' ? <Video size={30} /> : <Phone size={30} />}
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#00E5FF]">
              Incoming {activeCall.call_type === 'video' ? 'Video' : 'Voice'} Call
            </p>
            <h2 className="text-xl font-extrabold">{peerName}</h2>
          </div>
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => void onDecline(activeCall)}
              className="flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white"
            >
              <PhoneOff size={18} />
              Decline
            </button>
            <button
              type="button"
              onClick={() => void onAccept(activeCall)}
              className="flex items-center gap-2 rounded-full bg-[#00E5FF] px-5 py-3 text-sm font-bold text-[#001116]"
            >
              <Phone size={18} />
              Accept
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#03090D] text-white">
      <div className="flex items-center justify-between border-b border-[#124D60] bg-[#071923] px-4 py-3">
        <div>
          <p className="text-sm font-extrabold">{peerName}</p>
          <p className="text-xs text-[#00E5FF] capitalize">
            {activeCall.call_type} call · {activeCall.status}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void onHangUp(activeCall)}
          className="flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white"
        >
          <PhoneOff size={15} />
          End Call
        </button>
      </div>

      <div className="flex flex-1 items-center justify-center p-3">
        {error ? (
          <p className="text-sm text-red-300">{error}</p>
        ) : connecting || !roomAuth ? (
          <p className="text-sm text-[#B8C4CC]">Connecting to call room...</p>
        ) : (
          <div className="h-full w-full overflow-hidden rounded-2xl border border-[#124D60]">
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
