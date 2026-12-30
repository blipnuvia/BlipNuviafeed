'use client';

import React, { useEffect, useState } from 'react';

import { Chat, LiveKitRoom, RoomAudioRenderer, VideoTrack, isTrackReference, useLocalParticipant, useRoomContext, useTracks } from '@livekit/components-react';

import { Room, Track } from 'livekit-client';

import { MessageSquare, Mic, MicOff, MonitorUp, MoreVertical, Phone, PhoneOff, RefreshCw, Video, VideoOff, Volume2, VolumeX } from 'lucide-react';

const glass = 'pointer-events-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-xl';

type StageProps = {

video: boolean;

startedAt?: string | null;

auth: { token: string; url: string } | null;

error: string;

peerName: string;

avatar: React.ReactNode;

onEnd: () => void;

onMenu: () => void;

onPreview: () => void;

};

function Header({ peerName, status, onMenu, onPreview }: { peerName: string; status: string; onMenu: () => void; onPreview: () => void }) {

return (

<div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between px-4 pt-[calc(env(safe-area-inset-top)+16px)] text-white">

<span className="w-11" />

<button type="button" onClick={onPreview} className="min-w-0 text-center">

<span className="block truncate text-xl font-semibold drop-shadow">{peerName}</span>

<span className="mt-1 inline-block rounded-full border border-white/20 bg-black/40 px-4 py-1 text-xs tabular-nums backdrop-blur-xl">{status}</span>

</button>

<button type="button" aria-label="Call options" onClick={onMenu} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/30 backdrop-blur-xl"><MoreVertical size={20} /></button>

</div>

);

}

function EndButton({ onEnd }: { onEnd: () => void }) {

return <button type="button" aria-label="End call" onClick={onEnd} className="pointer-events-auto flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-[#E11D48] text-white shadow-xl"><PhoneOff size={28} /></button>;

}

function Live(props: StageProps) {

const { video, startedAt, peerName, avatar, onEnd, onMenu, onPreview } = props;

const room = useRoomContext();

const { localParticipant, isMicrophoneEnabled, isCameraEnabled, isScreenShareEnabled } = useLocalParticipant();

const tracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare]).filter(isTrackReference);

const remote = tracks.find((t) => !t.participant.isLocal && t.source === Track.Source.ScreenShare) || tracks.find((t) => !t.participant.isLocal);

const local = tracks.find((t) => t.participant.isLocal && t.source === Track.Source.Camera);

const [chatOpen, setChatOpen] = useState(false);

const [seconds, setSeconds] = useState(0);

useEffect(() => {

const start = startedAt ? new Date(startedAt).getTime() : Date.now();

const tick = () => setSeconds(Math.max(0, Math.floor((Date.now() - start) / 1000)));

tick();

const id = window.setInterval(tick, 1000);

return () => window.clearInterval(id);

}, [startedAt]);

const time = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((n) => String(n).padStart(2, '0')).join(':');

async function flip() {

try {

const cameras = await Room.getLocalDevices('videoinput');

const current = cameras.findIndex((c) => c.deviceId === room.getActiveDevice('videoinput'));

if (cameras.length > 1) await room.switchActiveDevice('videoinput', cameras[(current + 1) % cameras.length].deviceId);

} catch {}

}

const [speakerOff, setSpeakerOff] = useState(false);

const [note, setNote] = useState('');

const say = (text: string) => { setNote(text); window.setTimeout(() => setNote(''), 3500); };

async function speaker() {

try {

const outputs = 'setSinkId' in HTMLMediaElement.prototype ? await Room.getLocalDevices('audiooutput') : [];

if (outputs.length > 1) {

const next = outputs[(outputs.findIndex((o) => o.deviceId === room.getActiveDevice('audiooutput')) + 1) % outputs.length];

await room.switchActiveDevice('audiooutput', next.deviceId);

return say(`Sound: ${next.label || 'next speaker'}`);

}

} catch {}

setSpeakerOff(!speakerOff);

say(speakerOff ? 'Call sound on' : 'Call sound off');

}

const sharing = tracks.find((t) => t.source === Track.Source.ScreenShare);

function share() {

if (!canShare) return say('This phone browser cannot share its screen. Use a computer to share.');

void localParticipant.setScreenShareEnabled(!isScreenShareEnabled).catch(() => say('Screen sharing was not started.'));

}

const canShare = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia;

return (

<>

<div className="absolute inset-0 flex items-center justify-center">

{remote && remote.publication.isMuted !== true ? <VideoTrack trackRef={remote} className={`h-full w-full ${remote.source === Track.Source.ScreenShare ? 'object-contain' : 'object-cover'}`} /> : avatar}

</div>

<Header peerName={peerName} status={time} onMenu={onMenu} onPreview={onPreview} />

{local && isCameraEnabled && (

<div className="absolute right-4 top-28 z-20 h-40 w-28 overflow-hidden rounded-[26px] border border-white/30 bg-black shadow-xl">

<VideoTrack trackRef={local} className="h-full w-full object-cover" />

</div>

)}

{chatOpen && <div className="absolute inset-x-3 bottom-32 z-30 h-[45dvh] overflow-hidden rounded-3xl border border-white/20 bg-black/80 text-white backdrop-blur-xl"><Chat className="h-full w-full" /></div>}

<RoomAudioRenderer muted={speakerOff} />

{(note || sharing) && <p className="absolute inset-x-6 top-24 z-20 mx-auto w-fit max-w-[60%] rounded-full bg-black/60 px-4 py-2 text-center text-xs backdrop-blur-xl">{note || (sharing!.participant.isLocal ? 'You are sharing your screen' : `${peerName} is sharing their screen`)}</p>}

<div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 space-y-3 pb-[calc(env(safe-area-inset-bottom)+24px)]">

<div className="flex justify-center gap-4">

<button type="button" aria-label="In-call chat" onClick={() => setChatOpen(!chatOpen)} className={glass}><MessageSquare size={20} /></button>

<button type="button" aria-label="Share screen" aria-pressed={isScreenShareEnabled} onClick={share} className={glass}><MonitorUp size={20} /></button>

{video && <button type="button" aria-label="Switch camera" onClick={flip} className={glass}><RefreshCw size={20} /></button>}

</div>

<div className="flex items-center justify-center gap-4">

<button type="button" aria-label="Microphone" onClick={() => void localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled).catch(() => {})} className={glass}>{isMicrophoneEnabled ? <Mic size={20} /> : <MicOff size={20} />}</button>

<button type="button" aria-label="Speaker" onClick={speaker} className={glass}>{speakerOff ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>

<EndButton onEnd={onEnd} />

{video && <button type="button" aria-label="Camera" onClick={() => void localParticipant.setCameraEnabled(!isCameraEnabled).catch(() => {})} className={glass}>{isCameraEnabled ? <Video size={20} /> : <VideoOff size={20} />}</button>}

</div>

</div>

</>

);

}

function BlipCallStage(props: StageProps) {

const { auth, error, peerName, avatar, video, onEnd, onMenu, onPreview } = props;

return (

<div className="fixed inset-0 z-50 h-[100dvh] w-full overflow-hidden bg-black text-white">

{auth && !error ? (

<LiveKitRoom token={auth.token} serverUrl={auth.url} connect audio video={video} onDisconnected={onEnd} className="h-full w-full">

<Live {...props} />

</LiveKitRoom>

) : (

<>

<Header peerName={peerName} status={error ? 'Not connected' : 'Connecting...'} onMenu={onMenu} onPreview={onPreview} />

<div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">{avatar}{error && <p className="text-sm">{error}</p>}</div>

<div className="absolute inset-x-0 bottom-0 flex justify-center pb-[calc(env(safe-area-inset-bottom)+28px)]"><EndButton onEnd={onEnd} /></div>

</>

)}

</div>

);

}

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

renderContactInfo?: (peerId: string, close: () => void) => React.ReactNode;

}

export function BlipCallOverlay({ currentUserId, activeCall, peerName, peerHandle, peerAvatarUrl, getAccessToken, onAccept, onDecline, onHangUp, onOpenChat, onStartCall, renderContactInfo }: BlipCallOverlayProps) {

const [roomAuth, setRoomAuth] = useState<{ token: string; url: string } | null>(null);

const [connecting, setConnecting] = useState(false);

const [error, setError] = useState('');

const [panel, setPanel] = useState<'menu' | 'preview' | 'info' | null>(null);

useEffect(() => { setPanel(null); }, [activeCall?.id]);

useEffect(() => {

let cancelled = false;

async function fetchRoomToken() {

if (!activeCall || activeCall.status !== 'accepted') { setRoomAuth(null); setError(''); return; }

setConnecting(true);

setError('');

try {

const jwt = await getAccessToken();

if (!jwt) throw new Error('Sign in again to join the call.');

const res = await fetch('/api/calls/token', {

method: 'POST',

headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },

body: JSON.stringify({ roomName: activeCall.room_name }),

});

const data = await res.json().catch(() => ({}));

if (!res.ok || !data?.token || !data?.url) throw new Error(data?.error || 'Could not join call room.');

if (!cancelled) setRoomAuth({ token: data.token, url: data.url });

} catch (err: unknown) {

if (!cancelled) setError(err instanceof Error ? err.message : 'Call connection failed.');

} finally {

if (!cancelled) setConnecting(false);

}

}

void fetchRoomToken();

return () => { cancelled = true; };

}, [activeCall, getAccessToken]);

if (!activeCall || !currentUserId) return null;

const call = activeCall;

const peerId = call.caller_id === currentUserId ? call.callee_id : call.caller_id;

const handle = `@${(peerHandle || peerName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'member').replace(/^@/, '')}`;

const initials = peerName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'BN';

const avatar = (size: string) => (

<span className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#3FBF8F] bg-[#0F2A24] text-2xl font-extrabold text-[#5CF2C8]`}>

{peerAvatarUrl ? <img src={peerAvatarUrl} alt={peerName} className="h-full w-full object-cover" /> : initials}

</span>

);

const item = (label: string, action: () => void, style = 'border border-white/15 bg-white/10') => <button type="button" onClick={action} className={`w-full rounded-full px-5 py-3.5 text-sm font-bold ${style}`}>{label}</button>;

const ringing = call.status === 'ringing' && call.callee_id === currentUserId;

return (

<>

{ringing ? (

<div className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col items-center justify-between bg-[#061614] px-6 py-12 text-white">

<div className="flex w-full items-center justify-between">

<span className="rounded-full border border-white/20 px-4 py-1 text-xs font-bold uppercase">Incoming {call.call_type === 'video' ? 'video' : 'voice'} call</span>

<button type="button" aria-label="Call options" onClick={() => setPanel('menu')} className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10"><MoreVertical size={20} /></button>

</div>

<button type="button" onClick={() => setPanel('preview')} className="flex flex-col items-center gap-4">

{avatar('h-40 w-40')}

<span className="text-3xl font-extrabold">{peerName}</span>

<span className="text-sm opacity-60">{handle}</span>

</button>

<div className="flex gap-6">

<button type="button" onClick={() => void onDecline(call)} className="flex items-center gap-2 rounded-full bg-[#E11D48] px-7 py-4 text-sm font-bold"><PhoneOff size={20} />Decline</button>

<button type="button" onClick={() => void onAccept(call)} className="flex items-center gap-2 rounded-full bg-[#3FBF8F] px-7 py-4 text-sm font-bold text-[#061614]">{call.call_type === 'video' ? <Video size={20} /> : <Phone size={20} />}Accept</button>

</div>

</div>

) : (

<BlipCallStage video={call.call_type === 'video'} startedAt={call.started_at} auth={connecting ? null : roomAuth} error={error} peerName={peerName} avatar={avatar('h-32 w-32')} onEnd={() => void onHangUp(call)} onMenu={() => setPanel('menu')} onPreview={() => setPanel('preview')} />

)}

{(panel === 'menu' || panel === 'preview') && (

<div className="fixed inset-0 z-[65] flex flex-col items-center justify-end gap-3 bg-black/80 p-5 pb-10 text-white backdrop-blur-md">

{avatar('h-28 w-28')}

<p className="mb-2 text-center text-xl font-extrabold">{peerName}<span className="block text-xs font-normal opacity-60">{handle}</span></p>

{item('Contact info', () => setPanel('info'))}

{item('Open chat', () => { setPanel(null); onOpenChat?.(peerId); })}

{panel === 'preview' && onStartCall && item('Voice call', () => { setPanel(null); onStartCall(peerId, 'audio'); })}

{panel === 'preview' && onStartCall && item('Video call', () => { setPanel(null); onStartCall(peerId, 'video'); })}

{panel === 'menu' && item('End call', () => { setPanel(null); void onHangUp(call); }, 'bg-[#E11D48]')}

{item('Close', () => setPanel(null))}

</div>

)}

{panel === 'info' && renderContactInfo?.(peerId, () => setPanel(null))}

</>

);

}
