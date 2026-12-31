// app/page.tsx
'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Chat, LiveKitRoom, RoomAudioRenderer, VideoTrack, isTrackReference, useChat, useLocalParticipant, useTracks } from '@livekit/components-react';
import { Track } from 'livekit-client';
import { BlipCallOverlay, type CallSessionRecord } from '@/components/BlipCallOverlay';
import { GoLiveModal } from '@/components/live/GoLiveModal';
import { LiveRoomOverlay } from '@/components/live/LiveRoomOverlay';
import GifPicker from '@/components/GifPicker';
import StickerCreator from '@/components/StickerCreator';
import StickerOverlay, { type PlacedSticker } from '@/components/StickerOverlay';
import type { LiveSession } from '@/lib/live/types';
import {
  Search,
  Home,
  Compass,
  Plus,
  Inbox,
  UserRound,
  Camera,
  Image as ImageIcon,
  Mic,
  Square,
  Send,
  Share2,
  Bookmark,
  Heart,
  MessageCircle,
  Bell,
  Users,
  UserPlus,
  Grid3X3,
  QrCode,
  Video,
  Sparkles,
  AlertCircle,
  Loader2,
  Trash2,
  Lock,
  FileText,
  X,
  Upload,
  Building2,
  ChevronRight,
  Film,
  Wallet,
  Settings as SettingsIcon,
  Repeat2,
  MoreVertical,
  Volume2,
  Palette,
  Menu,
  Sliders,
  Clock,
  Languages,
  LogOut,
  Smile,
  Play,
  Pause,
  Check,
  Radio,
  Shield,
  Activity,
  Music,
  Scissors,
  Type,
  Wand2,
  RotateCcw,
  RotateCw,
  SwitchCamera,
  Disc,
  ArrowLeft,
  ArrowRight,
  Phone,
  PhoneCall,
  Contact,
  Pencil,
} from 'lucide-react';
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;
// Deduplicated notification creation. The database RPC enforces the deduplication window.
async function sendNotification({
  recipientId,
  type,
  title,
  body = null,
  dedupKey = null,
  dedupWindowSeconds = 60,
}: {
  recipientId: string;
  type: string;
  title: string;
  body?: string | null;
  dedupKey?: string | null;
  dedupWindowSeconds?: number;
}): Promise<string | null> {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const { data, error } = await supabase.rpc('create_notification_dedup', {
    p_recipient_id: recipientId,
    p_type: type,
    p_title: title,
    p_body: body,
    p_dedup_key: dedupKey,
    p_dedup_window_seconds: dedupWindowSeconds,
  });
  if (error) throw error;
  return data as string | null;
}
// Connection-request decisions are performed by the database RPC.
async function respondToConnectionRequest(
  requestId: string,
  action: 'accept' | 'decline'
): Promise<{ request_id: string; status: 'accepted' | 'declined' }> {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const { data, error } = await supabase.rpc('respond_connection_request', {
    p_request_id: requestId,
    p_action: action,
  });
  if (error) throw error;
  return data as { request_id: string; status: 'accepted' | 'declined' };
}
// Private media is exposed only through short-lived signed URLs.
async function getPrivateSignedUrl(
  bucket: 'blipnuvia-message-media' | 'blipnuvia-sounds-private',
  path: string,
  expiresInSeconds = 3600
): Promise<string> {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresInSeconds);
  if (error) throw error;
  return data.signedUrl;
}
function upsertById<T extends { id?: string | number }>(
  previous: T[],
  incoming: T | null | undefined
): T[] {
  if (incoming?.id === undefined || incoming.id === null) return previous;
  const rows = new Map<string | number, T>();
  previous.forEach((item) => {
    if (item.id !== undefined && item.id !== null) rows.set(item.id, item);
  });
  rows.set(incoming.id, { ...rows.get(incoming.id), ...incoming });
  return Array.from(rows.values());
}
type Screen =
  | 'home'
  | 'discover'
  | 'search'
  | 'sounds'
  | 'ai'
  | 'studio'
  | 'editor'
  | 'monetisation'
  | 'wallet'
  | 'settings'
  | 'inbox'
  | 'notifications'
  | 'profile'
  | 'public_profile'
  | 'community_detail'
  | 'trails'
  | 'library'
  | 'opportunities'
  | 'transparency'
  | 'info';
type HomeTab = 'For You' | 'Following' | 'Communities' | 'Explore';
type ProfileType = 'Personal' | 'Creator' | 'Business' | 'Professional';
type SearchCategory =
  | 'Top'
  | 'People and Creators'
  | 'Sounds'
  | 'Posts'
  | 'Videos'
  | 'Photos'
  | 'Topics'
  | 'Communities'
  | 'Businesses';
type SoundTab =
  | 'Recommended'
  | 'Trending'
  | 'Original'
  | 'Voice Clips'
  | 'Your Audio'
  | 'Favorites'
  | 'Recently Used';
type VisibilityOption = 'everyone' | 'followers' | 'none';
type ListVisibilityOption = 'everyone' | 'followers' | 'only_me';
type LikedVisibilityOption = 'everyone' | 'only_me';
interface Profile {
  id: string;
  full_name: string | null;
  handle: string | null;
  bio: string | null;
  profile_type?: ProfileType | string | null;
  avatar_url?: string | null;
banner_type?: 'static' | 'live' | null;
live_banner_url?: string | null;
live_banner_path?: string | null;
  cover_url?: string | null;
  about?: string | null;
  website?: string | null;
  location?: string | null;
  is_verified?: boolean | null;
  is_online?: boolean | null;
  last_seen?: string | null;
  created_at?: string;
  birth_date?: string | null;
  age_tier?: 'teen' | 'adult' | null;
  is_adult?: boolean | null;
}
interface Community {
  id: number;
  creator_id: string;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  rules: string | null;
  is_private: boolean;
  is_adult_only?: boolean | null;
  created_at: string;
}
interface CommunityMember {
  id: number;
  community_id: number;
  user_id: string;
  role: string;
  created_at: string;
}
interface SoundItem {
  id: string;
  creator_id: string;
  title: string;
  artist_name?: string | null;
  category?: string | null;
  sound_type?: 'original' | 'voice' | string | null;
  storage_path: string;
  mime_type?: string | null;
  duration_seconds?: number | null;
  is_public?: boolean | null;
  allow_reuse?: boolean | null;
  moderation_status?: 'approved' | 'pending' | 'restricted' | 'rejected' | string | null;
  rights_confirmed?: boolean | null;
  created_at: string;
}
interface SoundFavorite {
  id?: number | string;
  sound_id: string;
  user_id: string;
  created_at?: string;
}
interface SoundUsageCount {
  sound_id: string;
  usage_count: number;
}
interface Post {
  id: number;
  user_id: string | null;
  author_id: string | null;
  tag: string | null;
  title: string | null;
  body: string | null;
  content: string | null;
  type: string | null;
  media_url: string | null;
  media_urls?: string[] | null;
  sound_id?: string | null;
  visibility?: 'public' | 'followers' | 'private' | string | null;
  allow_downloads?: boolean | null;
  allow_comments?: boolean | null;
  allow_sharing?: boolean | null;
  location_tag?: string | null;
  community_id: number | null;
  is_adult_only?: boolean | null;
  created_at: string;
}
interface PostLike {
  post_id: number;
  user_id: string;
  created_at?: string;
}
interface CommentItem {
  id: number;
  post_id: number;
  author_id: string;
  parent_id?: number | null;
  body: string;
  created_at: string;
}
interface FollowItem {
  id: number;
  follower_id: string;
  following_id: string;
  created_at: string;
}
interface SavedPost {
  id: number;
  user_id: string;
  post_id: number;
  created_at: string;
}
interface StoryItem {
  id: number;
  author_id: string;
  caption: string;
  media_url: string | null;
  media_type?: 'photo' | 'video' | string | null;
  visibility?: 'public' | 'followers' | string | null;
  expires_at?: string | null;
  created_at: string;
}
interface MessageItem {
  id: number;
  sender_id: string;
  recipient_handle: string;
  body: string;
  media_url?: string | null;
  created_at: string;
  edited_at?: string | null;
  delivered_at?: string | null;
  read_at?: string | null;
}
interface LocalChatAttachment {
  kind: 'voice' | 'sticker' | 'post' | 'file';
  audioUrl?: string;
  duration?: number;
  sticker?: string;
  sharedPostId?: number;
  fileName?: string;
}
interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'message' | 'community' | 'system';
  actor_id?: string;
  text: string;
  created_at: string;
  post_id?: number;
  community_id?: number;
}
interface PostDraft {
  id: string;
  title: string;
  body: string;
  tag: string;
  type: 'text' | 'photo' | 'video';
  visibility: 'public' | 'followers' | 'private';
  community_id: string;
  location_tag?: string;
  sound_id?: string | null;
  savedAt: string;
}
interface VideoTextOverlay {
  id: string;
  text: string;
  xPercent: number;
  yPercent: number;
  fontFamily: 'sans' | 'serif' | 'mono' | 'cursive';
  fontSize: number;
  color: string;
  bgColor: string;
  align: 'left' | 'center' | 'right';
  startTime: number;
  endTime: number;
}
interface VideoStickerOverlay {
  id: string;
  emoji: string;
  xPercent: number;
  yPercent: number;
  scale: number;
}
interface VideoEditorSnapshot {
  trimStart: number;
  trimEnd: number;
  filterId: string;
  effectId: string;
  textOverlays: VideoTextOverlay[];
  stickers: VideoStickerOverlay[];
  originalVolume: number;
  soundVolume: number;
  voiceoverVolume: number;
  soundStartOffset: number;
  selectedSoundId: string | null;
}
interface VideoProjectDraft {
  id: string;
  caption: string;
  tag: string;
  visibility: 'public' | 'followers' | 'private';
  selectedSoundId: string | null;
  trimStart: number;
  trimEnd: number;
  filterId: string;
  effectId: string;
  textOverlays: VideoTextOverlay[];
  stickers: VideoStickerOverlay[];
  originalVolume: number;
  soundVolume: number;
  voiceoverVolume: number;
  soundStartOffset: number;
  savedAt: string;
}
interface UserSettingsState {
  isPrivateAccount: boolean;
  defaultPostVisibility: 'public' | 'followers' | 'private';
  followingListVisibility: ListVisibilityOption;
  likedPostsVisibility: LikedVisibilityOption;
  displayProfileOnShare: boolean;
  dmPermissions: VisibilityOption;
  mentionsPermissions: VisibilityOption;
  commentsPermissions: VisibilityOption;
  viewerHistoryEnabled: boolean;
  activeStatusVisibility: VisibilityOption;
  lastSeenVisibility: VisibilityOption;
  readReceipts: boolean;
  callPermissions: VisibilityOption;
  notifyLikes: boolean;
  notifyComments: boolean;
  notifyFollowers: boolean;
  notifyMentions: boolean;
  notifyMessages: boolean;
  notifyCalls: boolean;
  notifyCommunities: boolean;
  notifySystem: boolean;
  liveNotifications: boolean;
  liveAudience: 'everyone' | 'followers';
  dailyLimitMinutes: number;
  breakReminderMinutes: number;
  quietMode: boolean;
  appLanguage: string;
  autoCaptions: boolean;
  reducedMotion: boolean;
  allowContactsSync: boolean;
  allowLocationTagging: boolean;
  appWallpaper: string;
  mutedKeywords: string[];
  preferredTopics: string[];
  fontScale: 'normal' | 'large' | 'xlarge';
  highContrastMode: boolean;
}
const DEFAULT_USER_SETTINGS: UserSettingsState = {
  isPrivateAccount: false,
  defaultPostVisibility: 'public',
  followingListVisibility: 'everyone',
  likedPostsVisibility: 'only_me',
  displayProfileOnShare: true,
  dmPermissions: 'everyone',
  mentionsPermissions: 'everyone',
  commentsPermissions: 'everyone',
  viewerHistoryEnabled: true,
  activeStatusVisibility: 'everyone',
  lastSeenVisibility: 'followers',
  readReceipts: true,
  callPermissions: 'followers',
  notifyLikes: true,
  notifyComments: true,
  notifyFollowers: true,
  notifyMentions: true,
  notifyMessages: true,
  notifyCalls: true,
  notifyCommunities: true,
  notifySystem: true,
  liveNotifications: true,
  liveAudience: 'everyone',
  dailyLimitMinutes: 0,
  breakReminderMinutes: 0,
  quietMode: false,
  appLanguage: 'English',
  autoCaptions: true,
  reducedMotion: false,
  allowContactsSync: false,
  allowLocationTagging: false,
  appWallpaper: 'pitch-black',
  mutedKeywords: [],
  preferredTopics: ['Technology', 'Creativity', 'Community'],
  fontScale: 'normal',
  highContrastMode: false,
};
const CHAT_WALLPAPERS: { id: string; label: string; className: string }[] = [
  { id: 'pitch-black', label: 'Plain', className: 'bg-[rgb(var(--bn-bg))]' },
  {
    id: 'neon-dusk',
    label: 'Sage Dusk',
    className: 'bg-[radial-gradient(circle_at_top_right,rgb(var(--bn-jade)/0.22),rgb(var(--bn-bg))_65%)]',
  },
  {
    id: 'cyber-violet',
    label: 'Jade Glow',
    className: 'bg-[radial-gradient(circle_at_bottom_left,rgb(var(--bn-jade)/0.25),rgb(var(--bn-bg))_68%)]',
  },
  {
    id: 'magenta-aura',
    label: 'BlipNuvia Aura',
    className:
      'bg-[linear-gradient(160deg,rgb(var(--bn-jade)/0.16)_0%,rgb(var(--bn-bg))_48%,rgb(var(--bn-jade)/0.2)_100%)]',
  },
];
const BLIPNUVIA_STICKERS = ['🔥', '💖', '🚀', '✨', '🎉', '👏', '💜', '⚡', '🎯', '🤝', '👑', '🌟'];
const APPROVED_AUDIO_MIMES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/webm',
  'audio/mp4',
  'audio/aac',
  'audio/m4a',
  'audio/x-m4a',
]);
const SOUND_CATEGORIES = [
  'Original Audio',
  'Voiceover & Spoken',
  'Afrobeats & Rhythm',
  'Podcast & Talk',
  'Ambient & Chill',
  'Comedy & Reactions',
  'Education & Tips',
  'Sound Effects',
];
const VIDEO_FILTERS: { id: string; label: string; cssFilter: string }[] = [
  { id: 'none', label: 'Original', cssFilter: 'none' },
  { id: 'vivid', label: 'Vivid Neon', cssFilter: 'contrast(1.16) saturate(1.32)' },
  { id: 'warm', label: 'Golden Glow', cssFilter: 'sepia(0.24) saturate(1.25) brightness(1.04)' },
  { id: 'cool', label: 'Cyber Cool', cssFilter: 'hue-rotate(190deg) saturate(1.15) contrast(1.08)' },
  { id: 'mono', label: 'Noir B&W', cssFilter: 'grayscale(1) contrast(1.22)' },
  { id: 'fade', label: 'Matte Film', cssFilter: 'contrast(0.9) brightness(1.06) saturate(0.85)' },
  { id: 'crisp', label: 'HD Crisp', cssFilter: 'contrast(1.22) brightness(1.03)' },
];
const VIDEO_EFFECTS: { id: string; label: string; badge: string }[] = [
  { id: 'none', label: 'None', badge: 'Off' },
  { id: 'pulse', label: 'Beat Pulse', badge: 'Zoom' },
  { id: 'neon_frame', label: 'Neon Frame', badge: 'Glow' },
  { id: 'vignette', label: 'Cinema Vignette', badge: 'Focus' },
  { id: 'mirror', label: 'Horizontal Flip', badge: 'Mirror' },
];
function normalizeAudioMimeType(rawMime: string, fileName?: string): string {
  const base = (rawMime || '').split(';')[0].trim().toLowerCase();
  if (APPROVED_AUDIO_MIMES.has(base)) return base;
  if (fileName) {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    const extMap: Record<string, string> = {
      mp3: 'audio/mpeg',
      wav: 'audio/wav',
      ogg: 'audio/ogg',
      webm: 'audio/webm',
      mp4: 'audio/mp4',
      aac: 'audio/aac',
      m4a: 'audio/m4a',
    };
    if (extMap[ext]) return extMap[ext];
  }
  return base;
}
function getSupportedRecorderAudioMime(): { fullMime: string; baseMime: string; ext: string } | null {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') return null;
  const candidates = [
    { full: 'audio/webm;codecs=opus', base: 'audio/webm', ext: 'webm' },
    { full: 'audio/webm', base: 'audio/webm', ext: 'webm' },
    { full: 'audio/mp4', base: 'audio/mp4', ext: 'm4a' },
    { full: 'audio/ogg;codecs=opus', base: 'audio/ogg', ext: 'ogg' },
    { full: 'audio/ogg', base: 'audio/ogg', ext: 'ogg' },
  ];
  for (const c of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(c.full) && APPROVED_AUDIO_MIMES.has(c.base)) {
        return { fullMime: c.full, baseMime: c.base, ext: c.ext };
      }
    } catch {
      // Continue checking
    }
  }
  return null;
}
function formatDurationSeconds(sec?: number | null): string {
  if (!sec || !Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.round(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
}
function BlipNuviaVerifiedBadge({ size = 14 }: { size?: number }) {
  return (
    <span
      title="Verified BlipNuvia Account"
      aria-label="Verified BlipNuvia Account"
      className="inline-flex items-center justify-center shrink-0 align-middle"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="discBlueTickGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgb(var(--bn-jade))" />
            <stop offset="55%" stopColor="rgb(var(--bn-jade))" />
            <stop offset="100%" stopColor="rgb(var(--bn-jade))" />
          </linearGradient>
        </defs>
        <path
          d="M12 2L14.6 4.1L17.9 3.8L19.1 6.9L22 8.6L21.3 11.9L22.6 15L20.1 17.2L19.6 20.5L16.3 20.9L14.1 23.4L12 21.8L9.9 23.4L7.7 20.9L4.4 20.5L3.9 17.2L1.4 15L2.7 11.9L2 8.6L4.9 6.9L6.1 3.8L9.4 4.1L12 2Z"
          fill="url(#discBlueTickGrad)"
        />
        <path
          d="M8.3 12.2L10.8 14.7L16 9.5"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
function BlipNuviaOnlineDot({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  const dims = size === 'md' ? 'h-3 w-3' : 'h-2.5 w-2.5';
  return (
    <span
      title="Active now"
      aria-label="Active now"
      className={`${dims} rounded-full bg-gradient-to-tr from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] ring-2 ring-[rgb(var(--bn-card))] shadow-[0_0_8px_rgb(var(--bn-jade)/0.75)] inline-block shrink-0`}
    />
  );
}
function BlipNuviaOrbitalBLogo({
  iconOnly = false,
  size = 44,
}: {
  iconOnly?: boolean;
  size?: number;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3 select-none">
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
            body, .blipnuvia-manrope {
              font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
            }
          `,
        }}
      />
      <div
        style={{ width: size, height: size }}
        className="relative rounded-2xl p-[1.5px] bg-gradient-to-br from-[rgb(var(--bn-jade))] via-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] shadow-[0_0_18px_rgb(var(--bn-jade)/0.25)] flex-shrink-0"
      >
        <div className="h-full w-full rounded-[14.5px] bg-[rgb(var(--bn-bg))] flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgb(var(--bn-jade)/0.28),transparent_68%)]" />
          <svg
            viewBox="0 0 64 64"
            className="relative z-10 h-7 w-7 overflow-visible"
            role="img"
            aria-label="BlipNuvia Orbital B — Official Brand Symbol"
          >
            <defs>
              <linearGradient id="blipNuviaOrbitalGrad" x1="8%" y1="8%" x2="92%" y2="92%">
                <stop offset="0%" stopColor="rgb(var(--bn-jade))" />
                <stop offset="55%" stopColor="rgb(var(--bn-jade))" />
                <stop offset="100%" stopColor="rgb(var(--bn-jade))" />
              </linearGradient>
              <filter id="blipNuviaOrbitalGlow" x="-35%" y="-35%" width="170%" height="170%">
                <feGaussianBlur stdDeviation="2.1" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Futuristic B monogram */}
            <path
              d="M19 13 H34 C44 13 49 18 49 25 C49 30 46 33 41 34 C47 35 51 39 51 45 C51 53 45 57 34 57 H19 Z M28 21 V29 H34 C39 29 41 28 41 25 C41 22 39 21 34 21 Z M28 37 V49 H35 C41 49 43 47 43 43 C43 39 40 37 35 37 Z"
              fill="url(#blipNuviaOrbitalGrad)"
              fillRule="evenodd"
              filter="url(#blipNuviaOrbitalGlow)"
            />
            {/* Sweeping orbital ring */}
            <path
              d="M7 43 C14 56 37 60 54 39 C61 30 60 19 55 14"
              fill="none"
              stroke="url(#blipNuviaOrbitalGrad)"
              strokeWidth="2.8"
              strokeLinecap="round"
              filter="url(#blipNuviaOrbitalGlow)"
            />
            {/* Four-point guiding star */}
            <path
              d="M53 4 L55.2 10.8 L62 13 L55.2 15.2 L53 22 L50.8 15.2 L44 13 L50.8 10.8 Z"
              fill="rgb(var(--bn-jade))"
              filter="url(#blipNuviaOrbitalGlow)"
            />
          </svg>
        </div>
      </div>
      {!iconOnly && (
        <div className="flex min-w-0 flex-col gap-0.5 leading-none">
          <div className="flex items-center gap-1.5">
            <span className="blipnuvia-manrope text-base sm:text-lg leading-none font-extrabold tracking-wide text-[rgb(var(--bn-text))]">
              BLIPNUVIA
            </span>
          </div>
          <span className="whitespace-nowrap text-[10px] leading-tight font-medium tracking-[0.06em] text-[rgb(var(--bn-jade))]">
            Connect • Belong
          </span>
        </div>
      )}
    </div>
  );
}
function BlipNuviaAIRobot({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'lg' ? 'h-20 w-20' : size === 'sm' ? 'h-10 w-10' : 'h-14 w-14';
  return (
    <div
      className={`${dims} rounded-2xl p-[1.5px] bg-gradient-to-br from-[rgb(var(--bn-jade))] via-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] shadow-[0_6px_20px_rgb(var(--bn-jade)/0.32)] flex-shrink-0`}
    >
      <div className="h-full w-full rounded-[14.5px] bg-[rgb(var(--bn-card))] flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="h-4/5 w-4/5" aria-label="BlipNuvia AI Assistant">
          <line x1="32" y1="6" x2="32" y2="14" stroke="rgb(var(--bn-jade))" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="5" r="3.5" fill="rgb(var(--bn-jade))" />
          <rect x="6" y="25" width="6" height="14" rx="3" fill="rgb(var(--bn-jade))" />
          <rect x="52" y="25" width="6" height="14" rx="3" fill="rgb(var(--bn-jade))" />
          <rect x="12" y="15" width="40" height="32" rx="12" fill="rgb(var(--bn-soft))" stroke="rgb(var(--bn-jade))" strokeWidth="1.5" />
          <rect x="17" y="21" width="30" height="17" rx="8" fill="rgb(var(--bn-text))" />
          <circle cx="25.5" cy="29.5" r="3" fill="rgb(var(--bn-jade))" />
          <circle cx="38.5" cy="29.5" r="3" fill="rgb(var(--bn-jade))" />
          <circle cx="26.5" cy="28.5" r="1.2" fill="#FFFFFF" />
          <circle cx="39.5" cy="28.5" r="1.2" fill="#FFFFFF" />
          <path
            d="M27 41 Q32 44.5 37 41"
            fill="none"
            stroke="rgb(var(--bn-jade))"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
function getInitials(name?: string | null, handle?: string | null) {
  const source = (name || handle || 'B').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
function calculateAgeFromBirthDate(birthDate: string, now = new Date()): number {
  const dob = new Date(`${birthDate}T00:00:00`);
  if (!birthDate || Number.isNaN(dob.getTime())) return -1;
  let age = now.getFullYear() - dob.getFullYear();
  const monthDelta = now.getMonth() - dob.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < dob.getDate())) age -= 1;
  return age;
}
function formatTimeAgo(dateStr: string) {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}
function renderRichCaption(
  text: string,
  onHashtagClick: (tag: string) => void,
  onMentionClick: (handle: string) => void
) {
  const parts = text.split(/(#[a-zA-Z0-9_]+|@[a-zA-Z0-9_]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('#') && part.length > 1) {
      const cleanTag = part.slice(1);
      return (
        <button
          key={idx}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onHashtagClick(cleanTag);
          }}
          className="text-[rgb(var(--bn-jade))] font-semibold hover:underline"
        >
          {part}
        </button>
      );
    }
    if (part.startsWith('@') && part.length > 1) {
      const cleanHandle = part.slice(1);
      return (
        <button
          key={idx}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMentionClick(cleanHandle);
          }}
          className="text-[rgb(var(--bn-jade))] font-semibold hover:underline"
        >
          {part}
        </button>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
const STORY_MAX_AGE_MS = 24 * 60 * 60 * 1000;
function isStoryWithin24Hours(story: StoryItem, now = Date.now()): boolean {
  const createdAt = new Date(story.created_at).getTime();
  if (!Number.isFinite(createdAt) || now - createdAt >= STORY_MAX_AGE_MS) return false;
  if (story.expires_at) {
    const expiresAt = new Date(story.expires_at).getTime();
    if (!Number.isFinite(expiresAt) || expiresAt <= now) return false;
  }
  return true;
}
/* ---------- Living Canvas ---------- */
// ---- Appearance (Light is the default; Dark only when the user picks it) ----
type Appearance = 'light' | 'dark';
const APPEARANCE_KEY = 'blipnuvia_appearance';
const APPEARANCE_EVENT = 'blipnuvia-appearance-change';
function applyAppearance(mode: Appearance) {
  document.documentElement.dataset.theme = mode;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', mode === 'dark' ? '#061614' : '#FAF9F6');
  try {
    localStorage.setItem(APPEARANCE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(APPEARANCE_EVENT, { detail: mode }));
}
const APPEARANCE_OPTIONS = [
  { id: 'light', label: 'Light', note: 'White and sage (default)', bg: '#FAF9F6', card: '#FFFFFF', soft: '#DCE8E0', text: '#17211E', jade: '#4F7A64', border: '#E3E8E4' },
  { id: 'dark', label: 'Dark', note: 'Deep green with glass cards', bg: '#061614', card: 'rgba(15,42,36,0.82)', soft: '#0F2A24', text: '#EEF3EF', jade: '#3FBF8F', border: '#23463D' },
] as const;
function AppearancePicker({ onChoose }: { onChoose: (mode: Appearance) => void }) {
  const [selected, setSelected] = useState<Appearance>('light');
  useEffect(() => {
    setSelected(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    const onChange = (e: Event) => setSelected((e as CustomEvent<Appearance>).detail);
    window.addEventListener(APPEARANCE_EVENT, onChange);
    return () => window.removeEventListener(APPEARANCE_EVENT, onChange);
  }, []);
  return (
    <section className="space-y-3 border-t border-[rgb(var(--bn-line))] pt-3">
      <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">Appearance</h3>
      <div className="grid grid-cols-2 gap-3">
        {APPEARANCE_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected === option.id}
            onClick={() => onChoose(option.id)}
            className="relative overflow-hidden rounded-2xl border-2 p-3 text-left"
            style={{ background: option.bg, color: option.text, borderColor: selected === option.id ? option.jade : option.border }}
          >
            <span className="block space-y-2 rounded-xl border p-2" style={{ background: option.card, borderColor: option.border }}>
              <span className="block h-2 w-2/3 rounded-full" style={{ background: option.text }} />
              <span className="block h-8 rounded-lg" style={{ background: option.soft }} />
              <span className="block h-3 w-1/2 rounded-full" style={{ background: option.jade }} />
            </span>
            <span className="mt-2 block text-xs font-extrabold">{option.label}</span>
            <span className="block text-[10px] opacity-70">{option.note}</span>
            {selected === option.id && (
              <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full" style={{ background: option.jade, color: option.id === 'dark' ? '#061614' : '#FFFFFF' }}>
                <Check size={14} />
              </span>
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
const CANVAS_KEY = 'blipnuvia_living_canvas';
const CANVAS_EVENT = 'blipnuvia-canvas-change';
const CANVAS_OPTIONS = [
  ['bloom', 'Liquid Bloom'], ['aurora', 'Aurora Drift'], ['ripples', 'Signal Ripples'],
  ['constellation', 'Constellation'], ['ribbons', 'Silk Ribbons'], ['ember', 'Ember Tide'],
  ['orbit', 'Orbit Circles'], ['sparks', 'Rising Sparks'], ['sunbeams', 'Sunbeams'],
  ['grid', 'Pulse Grid'], ['still', 'Still'],
] as const;
type CanvasMode = (typeof CANVAS_OPTIONS)[number][0];
function useCanvasMode() {
  const [mode, setMode] = useState<CanvasMode>('bloom');
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CANVAS_KEY);
      if (CANVAS_OPTIONS.some(([id]) => id === saved)) setMode(saved as CanvasMode);
    } catch {}
    const onChange = (e: Event) => setMode((e as CustomEvent<CanvasMode>).detail);
    window.addEventListener(CANVAS_EVENT, onChange);
    return () => window.removeEventListener(CANVAS_EVENT, onChange);
  }, []);
  return mode;
}
const rnd = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const TINTS = ['79,122,100', '79,122,100', '220,232,224', '102,115,110'];
function themeValue(name: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}
function drawCanvas(c: CanvasRenderingContext2D, mode: CanvasMode, w: number, h: number, t: number) {
  TINTS.forEach((tint, i) => { TINTS[i] = themeValue(`--bn-canvas-${i + 1}`, tint); });
  const rgba = (i: number, a: number) => `rgba(${TINTS[i % 4]},${a})`;
  const dot = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
  };
  const glow = (x: number, y: number, r: number, tint: string, a: number) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${tint},${a})`); g.addColorStop(1, `rgba(${tint},0)`);
    dot(x, y, r, g as unknown as string);
  };
  const wave = (base: number, amp: number, f: number, p: number) => {
    c.beginPath();
    for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, base + Math.sin(x * f + p) * amp);
  };
  const u = Math.min(w, h);
  c.lineWidth = 1;
  if (mode === 'bloom') {
    for (let i = 0; i < 6; i++)
      glow(w * (0.5 + 0.45 * Math.sin(t * (0.05 + i * 0.008) + i * 2)),
        h * (0.5 + 0.42 * Math.cos(t * (0.04 + i * 0.006) + i * 3)),
        u * (0.45 + 0.15 * Math.sin(t * 0.09 + i)), TINTS[i % 3], i % 3 === 2 ? 0.55 : 0.2);
  } else if (mode === 'aurora') {
    for (let i = 0; i < 4; i++) {
      wave(h * (0.2 + i * 0.2), h * 0.06, 6 / w, t * 0.12 + i * 2);
      for (const [width, a] of [[90, 0.04], [46, 0.05], [18, 0.06]]) {
        c.lineWidth = width; c.strokeStyle = rgba(i, a); c.stroke();
      }
    }
  } else if (mode === 'ripples') {
    for (let i = 0; i < 9; i++) {
      const p = (t * 0.06 + i / 9) % 1;
      c.strokeStyle = rgba(i % 2, (1 - p) * 0.28);
      c.beginPath(); c.arc(w / 2, h * 0.45, p * Math.max(w, h) * 0.75, 0, 6.2832); c.stroke();
    }
  } else if (mode === 'constellation') {
    const pts = Array.from({ length: 40 }, (_, i) => [
      w * rnd(i, 1) + Math.sin(t * 0.08 + i) * 24, h * rnd(i, 2) + Math.cos(t * 0.07 + i * 2) * 24,
    ]);
    pts.forEach(([x, y], i) => {
      pts.slice(i + 1).forEach(([a, b]) => {
        const d = Math.hypot(a - x, b - y);
        if (d < u * 0.28) {
          c.strokeStyle = rgba(0, (1 - d / (u * 0.28)) * 0.22);
          c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.stroke();
        }
      });
      dot(x, y, 1.6, rgba(1, 0.25 + 0.3 * Math.abs(Math.sin(t * 0.7 + i))));
    });
  } else if (mode === 'ribbons') {
    for (let i = 0; i < 16; i++) {
      wave(h * 0.5 + (i - 8) * h * 0.035, h * 0.12, 5 / w, t * 0.15 + i * 0.28);
      c.strokeStyle = rgba(i % 2 ? 0 : 3, 0.2); c.stroke();
    }
  } else if (mode === 'ember') {
    for (let i = 0; i < 3; i++) {
      wave(h * (0.72 + i * 0.08), 18, (7 + i * 2) / w, t * (0.3 + i * 0.1) + i);
      c.lineTo(w, h); c.lineTo(0, h); c.fillStyle = rgba([2, 0, 1][i], [0.55, 0.14, 0.1][i]); c.fill();
    }
  } else if (mode === 'orbit') {
    for (let i = 1; i <= 6; i++) {
      const r = i * u * 0.12, a = t * (0.22 / i) * (i % 2 ? 1 : -1) + i;
      c.strokeStyle = rgba(0, 0.12); c.beginPath(); c.arc(w / 2, h / 2, r, 0, 6.2832); c.stroke();
      dot(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 3, rgba(i % 2, 0.6));
    }
  } else if (mode === 'sparks') {
    for (let i = 0; i < 55; i++) {
      const p = (rnd(i, 1) + t * (0.012 + rnd(i, 2) * 0.02)) % 1;
      dot(w * rnd(i, 3) + Math.sin(t * 0.4 + i) * 10, h * (1 - p), 0.8 + rnd(i, 4) * 1.4,
        rgba(i % 2, Math.sin(p * Math.PI) * 0.6));
    }
  } else if (mode === 'sunbeams') {
    for (let i = 0; i < 6; i++) {
      const x = w * (i / 5) + Math.sin(t * 0.12 + i) * w * 0.12;
      const g = c.createLinearGradient(0, 0, 0, h * 0.85);
      g.addColorStop(0, rgba(i % 2, 0.16)); g.addColorStop(1, rgba(i % 2, 0));
      c.fillStyle = g; c.beginPath(); c.moveTo(w / 2 - 8, -20); c.lineTo(w / 2 + 8, -20);
      c.lineTo(x + w * 0.09, h); c.lineTo(x - w * 0.09, h); c.fill();
    }
  } else if (mode === 'grid') {
    for (let x = 14; x < w; x += 28)
      for (let y = 14; y < h; y += 28) {
        const p = (Math.sin((x + y) * 0.018 - t * 0.7) + 1) / 2;
        dot(x, y, 1 + p, rgba(p > 0.7 ? 1 : 0, 0.08 + p * 0.28));
      }
  }
}
function CanvasLayer({ mode, follow = false }: { mode: CanvasMode; follow?: boolean }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, last = 0, clock = 8, w = 0, h = 0, target = 0, shift = 0;
    const paint = () => {
      c.clearRect(0, 0, w, h);
      if (follow) {
        const bg = c.createLinearGradient(0, 0, 0, h);
        const base = `rgb(${themeValue('--bn-bg', '250 249 246').split(' ').join(',')})`;
        bg.addColorStop(0, base); bg.addColorStop(1, base);
        c.fillStyle = bg; c.fillRect(0, 0, w, h);
        // feed colour: oxblood -> coral -> amber
        const stops = [3, 1, 2].map((n) => themeValue(`--bn-canvas-${n}`, TINTS[n - 1]).split(',').map(Number));
        const i = shift < 0.5 ? 0 : 1, k = shift * 2 - i;
        const mix = stops[i].map((v, n) => Math.round(v + (stops[i + 1][n] - v) * k));
        const wash = c.createRadialGradient(w / 2, 0, 0, w / 2, 0, h);
        wash.addColorStop(0, `rgba(${mix},${0.3 - shift * 0.14})`);
        wash.addColorStop(1, `rgba(${mix},0)`);
        c.fillStyle = wash; c.fillRect(0, 0, w, h);
      }
      drawCanvas(c, mode, w, h, clock);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 33) return;
      const step = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (mode !== 'still') clock += step;
      shift += (target - shift) * 0.05;
      paint();
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      paint();
      if (!document.hidden && !motion.matches) frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      w = el.width = el.clientWidth;
      h = el.height = el.clientHeight;
      paint();
    };
    const onScroll = (e: Event) => {
      const node = e.target === document ? document.documentElement : (e.target as HTMLElement);
      if (node.clientHeight < window.innerHeight * 0.5) return;
      target = Math.min(1, node.scrollTop / 4000);
      if (motion.matches) { shift = target; paint(); }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    sync();
    window.addEventListener(APPEARANCE_EVENT, paint);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener?.('change', sync);
    if (follow) document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener(APPEARANCE_EVENT, paint);
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener?.('change', sync);
      document.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, [mode, follow]);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
function LivingBackground() {
  const mode = useCanvasMode();
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <CanvasLayer mode={mode} follow />
    </div>
  );
}
function LivingCanvasPicker() {
  const mode = useCanvasMode();
  const choose = (id: CanvasMode) => {
    try { localStorage.setItem(CANVAS_KEY, id); } catch {}
    window.dispatchEvent(new CustomEvent(CANVAS_EVENT, { detail: id }));
  };
  return (
    <div className="space-y-3 border-t border-[rgb(var(--bn-line))] pt-3">
      <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">Living Canvas</h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {CANVAS_OPTIONS.map(([id, label]) => (
          <button key={id} type="button" onClick={() => choose(id)} aria-pressed={mode === id}
            className={`overflow-hidden rounded-2xl border bg-[rgb(var(--bn-bg))] text-left ${mode === id ? 'border-[rgb(var(--bn-jade))] shadow-[0_0_14px_rgb(var(--bn-jade)/0.35)]' : 'border-[rgb(var(--bn-line))]'}`}>
            <span className="relative block h-24"><CanvasLayer mode={id} /></span>
            <span className={`block px-3 py-2 text-xs font-bold ${mode === id ? 'bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]' : 'text-[rgb(var(--bn-text))]'}`}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
// News Hub: licensed feed via /api/news. Only article ids and links are stored.
type NewsItem = { id: string; title: string; description?: string; url: string; author?: string; image?: string; published: string };
type NewsStat = { article_id: string; user_id: string; body?: string; id?: number };
const VERIFIED_PUBLISHERS = new Set<string>([]); // add domains you have checked, e.g. 'example.com'
const publisherOf = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return 'Source'; } };
function NewsHub({ userId, onNotifications, notify }: { userId: string | null | undefined; onNotifications: () => void; notify: (message: string) => void }) {
  const [category, setCategory] = useState('all');
  const [items, setItems] = useState<NewsItem[]>([]);
  const [status, setStatus] = useState('Loading news...');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState<NewsItem | null>(null);
  const [draft, setDraft] = useState('');
  const [stats, setStats] = useState<{ likes: NewsStat[]; views: NewsStat[]; comments: NewsStat[] }>({ likes: [], views: [], comments: [] });
  async function loadStats(list: NewsItem[]) {
    if (!supabase || !list.length) return;
    const ids = list.map((n) => n.id);
    const [l, v, c] = await Promise.all([
      supabase.from('news_likes').select('article_id,user_id').in('article_id', ids),
      supabase.from('news_views').select('article_id,user_id').in('article_id', ids),
      supabase.from('news_comments').select('id,article_id,user_id,body').in('article_id', ids).order('created_at'),
    ]);
    setStats({ likes: (l.data || []) as NewsStat[], views: (v.data || []) as NewsStat[], comments: (c.data || []) as NewsStat[] });
  }
  useEffect(() => {
    let live = true;
    setItems([]); setStatus('Loading news...');
    fetch(`/api/news?category=${category}`).then((r) => r.json()).then((data) => {
      if (!live) return;
      const list: NewsItem[] = data.news || [];
      setItems(list); setStatus(data.error || (list.length ? '' : 'No news in this category right now.'));
      loadStats(list);
    }).catch(() => live && setStatus('News could not load. Check your connection.'));
    return () => { live = false; };
  }, [category]);
  async function write(action: PromiseLike<{ error: unknown }>) {
    const { error } = await action;
    if (error) notify('That did not save. Try again.');
    await loadStats(items);
  }
  const ref = (n: NewsItem) => ({ article_id: n.id, article_url: n.url, user_id: userId });
  function toggleLike(n: NewsItem) {
    if (!supabase || !userId) return notify('Sign in to like.');
    const liked = stats.likes.some((l) => l.article_id === n.id && l.user_id === userId);
    write(liked ? supabase.from('news_likes').delete().match({ article_id: n.id, user_id: userId }) : supabase.from('news_likes').insert(ref(n)));
  }
  function openArticle(n: NewsItem) {
    setOpen(n); setDraft('');
    if (supabase && userId && !stats.views.some((v) => v.article_id === n.id && v.user_id === userId)) write(supabase.from('news_views').upsert(ref(n), { onConflict: 'article_id,user_id', ignoreDuplicates: true }));
  }
  async function share(n: NewsItem) {
    try {
      if (navigator.share) await navigator.share({ title: n.title, url: n.url });
      else { await navigator.clipboard.writeText(n.url); notify('Link copied.'); }
    } catch {}
  }
  const round = 'flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-text))]';
  const byline = (n: NewsItem) => {
    const name = publisherOf(n.url);
    return (
      <div className="flex items-center gap-2.5 text-left">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[rgb(var(--bn-jade))] text-sm font-extrabold uppercase text-[rgb(var(--bn-on-jade))]">{name[0]}</span>
        <span className="min-w-0">
          <span className="flex items-center gap-1 text-sm font-bold">{name}{VERIFIED_PUBLISHERS.has(name) && <BlipNuviaVerifiedBadge size={13} />}</span>
          <span className="block text-[11px] text-[rgb(var(--bn-muted))]">{formatTimeAgo(n.published)}</span>
        </span>
      </div>
    );
  };
  const picture = (n: NewsItem, cls: string) => n.image && n.image !== 'None' ? <img src={n.image} alt="" loading="lazy" className={cls} /> : null;
  const actions = (n: NewsItem) => (
    <div className="flex items-center gap-2 text-xs font-semibold">
      <button type="button" aria-label="Like" onClick={() => toggleLike(n)} className="flex items-center gap-1 rounded-full border border-[rgb(var(--bn-line))] px-3 py-1.5"><Heart size={14} className={stats.likes.some((l) => l.article_id === n.id && l.user_id === userId) ? 'fill-[rgb(var(--bn-jade))] text-[rgb(var(--bn-jade))]' : ''} />{stats.likes.filter((l) => l.article_id === n.id).length}</button>
      <button type="button" aria-label="Comments" onClick={() => openArticle(n)} className="flex items-center gap-1 rounded-full border border-[rgb(var(--bn-line))] px-3 py-1.5"><MessageCircle size={14} />{stats.comments.filter((c) => c.article_id === n.id).length}</button>
      <span className="rounded-full border border-[rgb(var(--bn-line))] px-3 py-1.5">{stats.views.filter((v) => v.article_id === n.id).length} views</span>
      <button type="button" aria-label="Share" onClick={() => share(n)} className="ml-auto p-2"><Share2 size={16} /></button>
    </div>
  );
  return (
    <div className="space-y-3 pb-32 text-[rgb(var(--bn-text))]">
      <div className="flex items-center gap-2">
        <div className="mr-auto">
          <p className="text-[11px] font-semibold">{new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          <h1 className="text-xl font-extrabold">News Hub</h1>
        </div>
        <button type="button" aria-label="Search news" onClick={() => { setSearching(!searching); setQuery(''); }} className={round}><Search size={17} /></button>
        <button type="button" aria-label="Notifications" onClick={onNotifications} className={round}><Bell size={17} /></button>
      </div>
      {searching && <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search headlines" className="w-full rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] px-4 py-2.5 text-sm outline-none" />}
      <div data-no-main-swipe className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
        {[['all', 'All News'], ['sports', 'Sports'], ['world', 'World'], ['business', 'Business']].map(([id, label]) => <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(id)} className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-bold ${category === id ? 'bg-[rgb(var(--bn-text))] text-[rgb(var(--bn-bg))]' : 'bg-[rgb(var(--bn-card))]'}`}>{label}</button>)}
      </div>
      {status && <p className="py-8 text-center text-sm text-[rgb(var(--bn-muted))]">{status}</p>}
      {items.filter((n) => n.title.toLowerCase().includes(query.toLowerCase())).map((n) => (
        <article key={n.id} className="space-y-2.5 rounded-[24px] border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3">
          <button type="button" onClick={() => openArticle(n)} className="block w-full space-y-2 text-left">
            {byline(n)}
            <h2 className="text-[15px] font-bold leading-snug">{n.title}</h2>
            {picture(n, 'h-48 w-full rounded-[18px] object-cover')}
          </button>
          {actions(n)}
        </article>
      ))}
      {items.length > 0 && <p className="text-center text-[11px] text-[rgb(var(--bn-muted))]">News feed by Currents API</p>}
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 overflow-y-auto bg-[rgb(var(--bn-bg))]">
          <button type="button" aria-label="Back" onClick={() => setOpen(null)} className={`${round} fixed left-4 top-[calc(env(safe-area-inset-top)+12px)] z-10`}><ArrowLeft size={18} /></button>
          {picture(open, 'h-72 w-full object-cover')}
          <div className={`relative space-y-3 rounded-t-[30px] bg-[rgb(var(--bn-card))] p-5 pb-32 ${open.image && open.image !== 'None' ? '-mt-6' : 'pt-20'}`}>
            {byline(open)}
            <h2 className="text-xl font-extrabold leading-tight">{open.title}</h2>
            <p className="text-xs text-[rgb(var(--bn-muted))]">{new Date(open.published.replace(' +0000', 'Z').replace(' ', 'T')).toLocaleString()}{open.author ? ` · By ${open.author}` : ''}</p>
            <p className="text-sm leading-relaxed">{open.description}</p>
            <a href={open.url} target="_blank" rel="noopener noreferrer" className="block rounded-full bg-[rgb(var(--bn-jade))] py-3 text-center text-sm font-bold text-[rgb(var(--bn-on-jade))]">Read at source</a>
            {actions(open)}
            {stats.comments.filter((c) => c.article_id === open.id).map((c) => (
              <p key={c.id} className="rounded-2xl bg-[rgb(var(--bn-soft))] p-3 text-sm">
                <b>{c.user_id === userId ? 'You' : 'Member'}: </b>{c.body}
                {c.user_id === userId && <button type="button" onClick={() => supabase && write(supabase.from('news_comments').delete().eq('id', c.id!))} className="ml-2 text-xs underline">Delete</button>}
              </p>
            ))}
            <form onSubmit={(e) => { e.preventDefault(); const body = draft.trim(); if (!body) return; if (!supabase || !userId) return notify('Sign in to comment.'); setDraft(''); write(supabase.from('news_comments').insert({ ...ref(open), body })); }} className="flex gap-2">
              <input value={draft} maxLength={1000} onChange={(e) => setDraft(e.target.value)} placeholder="Add a comment" className="min-w-0 flex-1 rounded-full border border-[rgb(var(--bn-line))] bg-transparent px-4 py-2 text-sm outline-none" />
              <button type="submit" aria-label="Send comment" className={round}><Send size={16} /></button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
// Friendly Hours: scheduled community hangouts
type Hour = { id: string; creator_id: string; title: string; tags: string[]; cover_url: string | null; starts_at: string };
type HourPerson = { id: string; full_name?: string | null; handle?: string | null; avatar_url?: string | null };
const FH_GRADIENT = 'bg-gradient-to-r from-[#F7A45E] to-[#D98BD6]';
const FH_ROUND = 'relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-black/5 bg-white/50 text-[#1F1D1E] shadow-sm';
const FH_DOCK = 'flex h-14 flex-1 items-center justify-center rounded-full border border-white/15 text-white';
function FhIcon({ d, size = 22 }: { d: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
const FH_PATHS = { menu: 'M4 7h16M4 12h16M4 17h16', bell: 'M6 16V10a6 6 0 1 1 12 0v6l2 2H4zM10 21h4', x: 'M6 6l12 12M18 6L6 18', star: 'M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z', share: 'M13 5l8 7-8 7v-4c-5 0-8 1-10 4 0-6 4-10 10-10z', heart: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z', back: 'M19 12H5M11 6l-6 6 6 6', chat: 'M4 5h16v11H9l-5 4z', cam: 'M3 7h12v10H3zM15 11l6-3v8l-6-3', phones: 'M4 18v-5a8 8 0 0 1 16 0v5M4 15h3v5H4zM17 15h3v5h-3z', mic: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3', micOff: 'M4 4l16 16M9 9v2a3 3 0 0 0 5 2M15 9V6a3 3 0 0 0-6 0M5 11a7 7 0 0 0 11 6M12 18v3', wave: 'M5 10v4M9 7v10M13 5v14M17 8v8M21 11v2', end: 'M3 15c5-6 13-6 18 0l-3 3-3-2v-3H9v3l-3 2zM5 4l14 16' };
function FhRoomView({ people, onLeave }: { people: HourPerson[]; onLeave: () => void }) {
  const tiles = useTracks([{ source: Track.Source.Camera, withPlaceholder: true }]);
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled } = useLocalParticipant();
  const { chatMessages } = useChat();
  const [chatOpen, setChatOpen] = useState(false);
  const [seen, setSeen] = useState(0);
  const [quiet, setQuiet] = useState(false);
  useEffect(() => { if (chatOpen) setSeen(chatMessages.length); }, [chatOpen, chatMessages.length]);
  const unread = chatMessages.length - seen;
  const round = 'relative flex h-12 w-12 items-center justify-center rounded-full border border-white/10 text-white';
  return (
    <div className="flex h-full flex-col bg-[#1F1D1E]">
      <RoomAudioRenderer muted={quiet} />
      <div className="flex items-center justify-between px-4 pb-3 pt-[calc(env(safe-area-inset-top)+12px)] text-white">
        <button type="button" aria-label="Leave room" onClick={onLeave} className={round}><FhIcon d={FH_PATHS.back} /></button>
        <span className="text-lg font-medium">room chat</span>
        <button type="button" aria-label="Room messages" onClick={() => setChatOpen(!chatOpen)} className={round}><FhIcon d={FH_PATHS.chat} />{unread > 0 && !chatOpen && <span className={`${FH_GRADIENT} absolute -left-1 top-0 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold`}>{unread}</span>}</button>
      </div>
      <div className="relative min-h-0 flex-1">
        <div className="grid h-full auto-rows-[calc((100%-8px)/3)] grid-cols-2 gap-1 overflow-y-auto px-1">
          {tiles.map((t) => {
            const person = people.find((p) => p.id === t.participant.identity);
            const state = !t.participant.isMicrophoneEnabled ? FH_PATHS.micOff : t.participant.isSpeaking ? FH_PATHS.wave : FH_PATHS.mic;
            return (
              <div key={t.participant.identity} className="relative overflow-hidden rounded-[26px] bg-[#2C292A]">
                {isTrackReference(t) && !t.publication.isMuted ? <VideoTrack trackRef={t} className="h-full w-full object-cover" /> : person?.avatar_url ? <img src={person.avatar_url} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-white">{person?.full_name || 'Member'}</span>}
                <span className="absolute left-2 top-2 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white backdrop-blur-md"><FhIcon d={state} size={17} /></span>
              </div>
            );
          })}
        </div>
        {chatOpen && <div className="absolute inset-x-2 bottom-2 h-2/3 overflow-hidden rounded-[26px] bg-black/85 text-white backdrop-blur-xl"><Chat className="h-full w-full" /></div>}
      </div>
      <div className="flex justify-center bg-[#E6ECEA] pb-[calc(env(safe-area-inset-bottom)+20px)] pt-4">
        <div className="flex w-64 gap-1 rounded-full bg-[#1F1D1E] p-1">
          <button type="button" aria-label="Camera" aria-pressed={!isCameraEnabled} onClick={() => void localParticipant.setCameraEnabled(!isCameraEnabled).catch(() => {})} className={`${FH_DOCK} ${isCameraEnabled ? '' : 'opacity-40'}`}><FhIcon d={FH_PATHS.cam} /></button>
          <button type="button" aria-label="Room sound" aria-pressed={quiet} onClick={() => setQuiet(!quiet)} className={`${FH_DOCK} ${quiet ? 'opacity-40' : ''}`}><FhIcon d={FH_PATHS.phones} /></button>
          <button type="button" aria-label="Microphone" aria-pressed={!isMicrophoneEnabled} onClick={() => void localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled).catch(() => {})} className={FH_DOCK}><FhIcon d={isMicrophoneEnabled ? FH_PATHS.mic : FH_PATHS.micOff} /></button>
          <button type="button" aria-label="Leave" onClick={onLeave} className={`${FH_DOCK} ${FH_GRADIENT}`}><FhIcon d={FH_PATHS.end} /></button>
        </div>
      </div>
    </div>
  );
}
function FriendlyHours({ communityId, communityName, userId, canHost, members, onClose, notify }: { communityId: number; communityName: string; userId: string; canHost: boolean; members: HourPerson[]; onClose: () => void; notify: (message: string) => void }) {
  const [hours, setHours] = useState<Hour[]>([]);
  const [reminders, setReminders] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [list, setList] = useState(false);
  const [form, setForm] = useState({ title: '', tags: '', when: '' });
  const [cover, setCover] = useState<File | null>(null);
  const [auth, setAuth] = useState<{ token: string; url: string } | null>(null);
  async function load() {
    if (!supabase) return;
    const since = new Date(Date.now() - 10800000).toISOString();
    const [h, r] = await Promise.all([
      supabase.from('friendly_hours').select('id,creator_id,title,tags,cover_url,starts_at').eq('community_id', communityId).gte('starts_at', since).order('starts_at'),
      supabase.from('friendly_hour_reminders').select('hour_id'),
    ]);
    setHours(h.data || []); setReminders((r.data || []).map((x) => x.hour_id));
  }
  useEffect(() => { load(); }, [communityId]);
  const hour = hours[index % (hours.length || 1)];
  const when = (iso: string) => new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  async function remind() {
    if (!supabase || !hour) return;
    const on = reminders.includes(hour.id);
    const { error } = on ? await supabase.from('friendly_hour_reminders').delete().match({ hour_id: hour.id, user_id: userId }) : await supabase.from('friendly_hour_reminders').insert({ hour_id: hour.id, user_id: userId });
    if (error) return notify('That did not save.');
    setReminders(on ? reminders.filter((x) => x !== hour.id) : [...reminders, hour.id]);
    if (on) return notify('Reminder removed.');
    const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '');
    const start = new Date(hour.starts_at).getTime();
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Blipnuvia//EN', 'BEGIN:VEVENT', `UID:${hour.id}`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(start + 3600000)}`, `SUMMARY:${hour.title.replace(/[\r\n,;]/g, ' ')}`, 'BEGIN:VALARM', 'TRIGGER:-PT10M', 'ACTION:DISPLAY', 'DESCRIPTION:Friendly Hours', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    link.download = 'friendly-hours.ics';
    link.click();
    notify('Open the file to add the reminder to your calendar.');
  }
  async function join() {
    if (!supabase || !hour) return;
    const { data } = await supabase.auth.getSession();
    const res = await fetch('/api/hours/token', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token}` }, body: JSON.stringify({ hourId: hour.id }) });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return notify(body.error || 'Could not join.');
    setAuth(body);
  }
  async function share() {
    if (!hour) return;
    const text = `${hour.title}, ${when(hour.starts_at)}, in ${communityName} on Blipnuvia`;
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); notify('Copied.'); } } catch {}
  }
  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !form.title.trim() || !form.when) return notify('Add a title and time.');
    let cover_url: string | null = null;
    if (cover) {
      const path = `${userId}/hours/${Date.now()}-${cover.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
      const { error } = await supabase.storage.from('blipnuvia-media').upload(path, cover);
      if (error) return notify('Photo did not upload.');
      cover_url = supabase.storage.from('blipnuvia-media').getPublicUrl(path).data.publicUrl;
    }
    const tags = form.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 4);
    const { error } = await supabase.from('friendly_hours').insert({ community_id: communityId, creator_id: userId, title: form.title.trim(), tags, cover_url, starts_at: new Date(form.when).toISOString() });
    if (error) return notify('Could not create it.');
    setForm({ title: '', tags: '', when: '' }); setCover(null); setList(false); setIndex(0); load();
  }
  if (auth) return <div className="fixed inset-0 z-[85]"><LiveKitRoom token={auth.token} serverUrl={auth.url} connect audio video onDisconnected={() => setAuth(null)} className="h-full"><FhRoomView people={members} onLeave={() => setAuth(null)} /></LiveKitRoom></div>;
  const field = 'w-full rounded-full border border-black/10 bg-white px-4 py-3 text-sm outline-none';
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[80] flex h-[100dvh] flex-col bg-[#E6ECEA] px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-[calc(env(safe-area-inset-top)+12px)] text-[#1F1D1E]">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="All hangouts" onClick={() => setList(!list)} className={FH_ROUND}><FhIcon d={list ? FH_PATHS.x : FH_PATHS.menu} /></button>
        <span className="text-[28px] font-semibold tracking-tight">friendlyhours</span>
        <button type="button" aria-label="My reminders" onClick={() => setList(true)} className={FH_ROUND}><FhIcon d={FH_PATHS.bell} />{reminders.filter((id) => hours.some((h) => h.id === id)).length > 0 && <span className={`${FH_GRADIENT} absolute -left-2 top-4 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white`}>{reminders.filter((id) => hours.some((h) => h.id === id)).length}</span>}</button>
      </div>
      <div className="flex items-center justify-between gap-3 py-4">
        <div className="flex">
          {members.slice(0, 3).map((m, i) => <span key={m.id} className={`h-16 w-16 overflow-hidden rounded-full border-2 border-white bg-[#c9d3d0] ${i ? '-ml-6' : ''}`}>{m.avatar_url && <img src={m.avatar_url} alt="" className="h-full w-full object-cover" />}</span>)}
          {members.length > 3 && <span className="relative -ml-6 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-[#EEF2F1] text-sm">+{members.length - 3}</span>}
        </div>
        <div className="min-w-0 text-right"><p className="truncate text-lg">{communityName}</p><p className="text-sm text-black/50">{members.length} Members</p></div>
      </div>
      {list ? (
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
          <button type="button" onClick={onClose} className="w-full rounded-full bg-white/70 py-3 text-sm font-bold">Back to community</button>
          {hours.map((h, i) => <div key={h.id} className="flex items-center gap-2 rounded-3xl bg-white/70 p-3"><button type="button" onClick={() => { setIndex(i); setList(false); }} className="min-w-0 flex-1 text-left"><b className="block truncate text-sm">{h.title}</b><span className="text-xs text-black/50">{when(h.starts_at)}</span></button>{h.creator_id === userId && <button type="button" onClick={async () => { if (supabase && window.confirm('Cancel this hangout?')) { await supabase.from('friendly_hours').delete().eq('id', h.id); load(); } }} className="text-xs text-red-600">Cancel</button>}</div>)}
          {canHost && (
            <form onSubmit={create} className="space-y-2 pt-2">
              <input value={form.title} maxLength={80} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className={field} />
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Tags, separated by commas" className={field} />
              <input type="datetime-local" value={form.when} onChange={(e) => setForm({ ...form, when: e.target.value })} className={field} />
              <input type="file" accept="image/*" aria-label="Cover photo" onChange={(e) => setCover(e.target.files?.[0] || null)} className="text-xs" />
              <button type="submit" className={`${FH_GRADIENT} w-full rounded-full py-3 text-sm font-bold text-white`}>Schedule hangout</button>
            </form>
          )}
        </div>
      ) : hour ? (
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-[36px] bg-[#35706F]">
          {hour.cover_url && <img src={hour.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-24 text-white">
            <p className="px-5 text-xs font-medium">{when(hour.starts_at)}</p>
            <h2 className="line-clamp-3 max-w-[85%] px-5 text-[40px] font-bold leading-[0.98] tracking-tight">{hour.title}</h2>
            <div className="mt-4 flex flex-wrap justify-center gap-2">{hour.tags.map((t) => <span key={t} className="rounded-full bg-black/30 px-4 py-2 text-sm backdrop-blur-md">{t}</span>)}</div>
            <div className="mt-4 flex gap-1 rounded-full bg-[#1F1D1E] p-1">
              <button type="button" aria-label="Next hangout" onClick={() => setIndex(index + 1)} className={FH_DOCK}><FhIcon d={FH_PATHS.x} size={26} /></button>
              <button type="button" aria-label="Remind me" aria-pressed={reminders.includes(hour.id)} onClick={remind} className={`${FH_DOCK} ${reminders.includes(hour.id) ? 'bg-white/20' : ''}`}><FhIcon d={FH_PATHS.star} size={26} /></button>
              <button type="button" aria-label="Share" onClick={share} className={FH_DOCK}><FhIcon d={FH_PATHS.share} size={26} /></button>
              <button type="button" aria-label="Join" onClick={join} className={`${FH_DOCK} ${FH_GRADIENT} flex-[1.6] gap-2 text-sm font-bold`}><FhIcon d={FH_PATHS.heart} />Join</button>
            </div>
          </div>
        </div>
      ) : (
        <p className="m-auto px-6 text-center text-sm text-black/50">{canHost ? 'No hangouts yet. Open the menu to schedule one.' : 'No hangouts yet.'}</p>
      )}
    </div>
  );
}
// Community members, invites, chat and announcements
function CommunityHub({ communityName, communityId, creatorId, userId, profiles, notify }: { communityName: string; communityId: number; creatorId: string; userId: string; profiles: { id: string; handle?: string | null; full_name?: string | null }[]; notify: (message: string) => void }) {
  const [members, setMembers] = useState<{ id: number; user_id: string; role: string }[]>([]);
  const [chat, setChat] = useState<{ id: string; sender_id: string; content: string | null; is_announcement: boolean }[]>([]);
  const [photo, setPhoto] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [announce, setAnnounce] = useState(false);
  const [handle, setHandle] = useState('');
  const [hoursOpen, setHoursOpen] = useState(false);
  const me = members.find((m) => m.user_id === userId);
  const isCreator = creatorId === userId;
  const isAdmin = isCreator || me?.role === 'admin';
  const nameOf = (id: string) => { const p = profiles.find((x) => x.id === id); return p?.full_name || p?.handle || 'Member'; };
  async function load() {
    if (!supabase) return;
    const [m, c, info] = await Promise.all([
      supabase.from('community_members').select('id,user_id,role').eq('community_id', communityId),
      supabase.from('community_messages').select('id,sender_id,content,is_announcement').eq('community_ref', communityId).order('created_at', { ascending: false }).limit(100),
      supabase.from('communities').select('photo_url').eq('id', communityId).maybeSingle(),
    ]);
    setMembers(m.data || []); setChat((c.data || []).reverse()); setPhoto(info.data?.photo_url || null);
  }
  useEffect(() => {
    setMembers([]); setChat([]); setPhoto(null); load();
    if (!supabase) return;
    const client = supabase;
    const channel = client.channel(`hub-${communityId}`).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'community_messages', filter: `community_ref=eq.${communityId}` }, () => load()).subscribe();
    return () => { client.removeChannel(channel); };
  }, [communityId, userId]);
  async function run(action: PromiseLike<{ error: unknown }>, done?: string) {
    const { error } = await action;
    notify(error ? 'That did not work. Try again.' : done || 'Done.');
    await load();
  }
  async function send(e: React.FormEvent) {
    e.preventDefault();
    const content = draft.trim();
    if (!supabase || !content) return;
    const { error } = await supabase.from('community_messages').insert({ community_ref: communityId, sender_id: userId, content, is_announcement: announce && isAdmin });
    if (error) return notify('Message not sent.');
    setDraft(''); setAnnounce(false); load();
  }
  function invite(e: React.FormEvent) {
    e.preventDefault();
    const wanted = handle.trim().replace(/^@/, '').toLowerCase();
    const person = profiles.find((p) => p.handle?.toLowerCase() === wanted);
    if (!supabase || !person) return notify('No one has that username.');
    if (members.some((m) => m.user_id === person.id)) return notify('They are already a member.');
    setHandle('');
    run(supabase.from('group_invitations').insert({ community_ref: communityId, inviter_id: userId, invitee_id: person.id, status: 'pending' }), 'Invite sent.');
  }
  async function changePhoto(file?: File) {
    if (!supabase || !file) return;
    const path = `${userId}/communities/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
    const { error } = await supabase.storage.from('blipnuvia-media').upload(path, file);
    if (error) return notify('Photo did not upload.');
    run(supabase.from('communities').update({ photo_url: supabase.storage.from('blipnuvia-media').getPublicUrl(path).data.publicUrl }).eq('id', communityId), 'Photo saved.');
  }
  if (!me && !isCreator) return null;
  const card = 'space-y-2 rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3 text-[rgb(var(--bn-text))]';
  const field = 'min-w-0 flex-1 rounded-full border border-[rgb(var(--bn-line))] bg-transparent px-3 py-2 text-xs outline-none';
  const button = 'rounded-full bg-[rgb(var(--bn-jade))] px-4 py-2 text-xs font-bold text-[rgb(var(--bn-on-jade))]';
  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setHoursOpen(true)} className={`${FH_GRADIENT} w-full rounded-full py-3 text-sm font-bold text-white`}>Friendly Hours</button>
      {hoursOpen && <FriendlyHours communityId={communityId} communityName={communityName} userId={userId} canHost={isAdmin} members={members.map((m) => profiles.find((p) => p.id === m.user_id) || { id: m.user_id })} onClose={() => setHoursOpen(false)} notify={notify} />}
      <div className={card}>
        {photo && <img src={photo} alt="" className="h-20 w-20 rounded-full object-cover" />}
        {isCreator && <label className="block text-xs font-bold">Community photo<input type="file" accept="image/*" onChange={(e) => changePhoto(e.target.files?.[0])} className="mt-1 block text-xs" /></label>}
        <div className="max-h-72 space-y-2 overflow-y-auto">
          {chat.map((c) => <p key={c.id} className={`rounded-2xl p-2.5 text-sm ${c.is_announcement ? 'border border-[rgb(var(--bn-jade))]' : 'bg-[rgb(var(--bn-soft))]'}`}><b className="block text-[11px]">{c.is_announcement ? 'Announcement · ' : ''}{nameOf(c.sender_id)}</b>{c.content}</p>)}
          {chat.length === 0 && <p className="text-xs text-[rgb(var(--bn-muted))]">No messages yet.</p>}
        </div>
        <form onSubmit={send} className="flex gap-2"><input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message the community" className={field} /><button type="submit" className={button}>Send</button></form>
        {isAdmin && <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={announce} onChange={(e) => setAnnounce(e.target.checked)} />Post as announcement</label>}
      </div>
      <details className={card}>
        <summary className="text-sm font-bold">Members ({members.length})</summary>
        <form onSubmit={invite} className="flex gap-2 pt-2"><input value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="Invite by username" className={field} /><button type="submit" className={button}>Invite</button></form>
        {members.map((m) => (
          <div key={m.id} className="flex items-center gap-2 text-xs">
            <span className="min-w-0 flex-1 truncate">{nameOf(m.user_id)}{m.user_id === creatorId ? ' · Creator' : m.role === 'admin' ? ' · Admin' : ''}</span>
            {isCreator && m.user_id !== creatorId && <button type="button" onClick={() => supabase && run(supabase.from('community_members').update({ role: m.role === 'admin' ? 'member' : 'admin' }).eq('id', m.id))} className="underline">{m.role === 'admin' ? 'Remove admin' : 'Make admin'}</button>}
            {m.user_id !== creatorId && m.user_id !== userId && (isCreator || (isAdmin && m.role === 'member')) && <button type="button" onClick={() => supabase && window.confirm('Remove this member?') && run(supabase.from('community_members').delete().eq('id', m.id), 'Member removed.')} className="text-red-500">Remove</button>}
          </div>
        ))}
      </details>
    </div>
  );
}
function CommunityInvites({ userId, notify }: { userId: string; notify: (message: string) => void }) {
  const [invites, setInvites] = useState<{ id: string; community_ref: number; name: string }[]>([]);
  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    client.from('group_invitations').select('id,community_ref').eq('invitee_id', userId).eq('status', 'pending').not('community_ref', 'is', null).then(async ({ data }) => {
      if (!data?.length) return setInvites([]);
      const names = await client.from('communities').select('id,name').in('id', data.map((i) => i.community_ref));
      setInvites(data.map((i) => ({ ...i, name: names.data?.find((c) => c.id === i.community_ref)?.name || 'Community' })));
    });
  }, [userId]);
  async function answer(invite: { id: string; community_ref: number }, join: boolean) {
    if (!supabase) return;
    if (join) {
      const { error } = await supabase.from('community_members').insert({ community_id: invite.community_ref, user_id: userId, role: 'member' });
      if (error && error.code !== '23505') return notify('Could not join.');
    }
    const { error } = await supabase.from('group_invitations').update({ status: join ? 'accepted' : 'declined', updated_at: new Date().toISOString() }).eq('id', invite.id);
    if (error) return notify('That did not save.');
    setInvites((all) => all.filter((i) => i.id !== invite.id));
    if (join) window.location.reload();
  }
  return <>{invites.map((i) => <div key={i.id} className="flex shrink-0 items-center gap-2 rounded-2xl bg-[rgb(var(--bn-card))] p-3 text-xs text-[rgb(var(--bn-text))]"><span className="flex-1">Invite to <b>{i.name}</b></span><button type="button" onClick={() => answer(i, true)} className="font-bold text-[rgb(var(--bn-jade))]">Join</button><button type="button" onClick={() => answer(i, false)}>Decline</button></div>)}</>;
}
// Blip Shield: one privacy engine for Chats and Blip Space
type ShieldPrefs = { space: boolean; allPrivate: boolean; chats: string[]; guard: boolean };
const SHIELD_OFF: ShieldPrefs = { space: false, allPrivate: false, chats: [], guard: false };
const SHIELD_CSS = `[data-shield="on"] :is(p,img,video,.truncate):not([data-reveal],[data-reveal] *){filter:blur(12px)!important;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}`;
function useBlipShield(userId: string | null | undefined, active: boolean, space: boolean, chat: string | null, inCall: boolean) {
  const [prefs, setPrefs] = useState<ShieldPrefs>(SHIELD_OFF);
  const [manual, setManual] = useState<boolean | null>(null);
  const [guardAlert, setGuardAlert] = useState(false);
  const [hidden, setHidden] = useState(false);
  const mutedUntil = useRef(0);
  const key = `blip_shield_${userId || 'guest'}`;
  useEffect(() => {
    try { setPrefs({ ...SHIELD_OFF, ...JSON.parse(localStorage.getItem(key) || '{}') }); } catch { setPrefs(SHIELD_OFF); }
  }, [key]);
  const save = (next: ShieldPrefs) => { setPrefs(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch {} };
  useEffect(() => { setManual(null); setGuardAlert(false); }, [active, space, chat]);
  const auto = space ? prefs.space : prefs.allPrivate || (!!chat && prefs.chats.includes(chat));
  const on = active && (guardAlert || (manual ?? auto));
  useEffect(() => {
    const change = () => setHidden(document.visibilityState === 'hidden');
    const hide = () => setHidden(true);
    document.addEventListener('visibilitychange', change);
    window.addEventListener('pagehide', hide);
    window.addEventListener('pageshow', change);
    return () => { document.removeEventListener('visibilitychange', change); window.removeEventListener('pagehide', hide); window.removeEventListener('pageshow', change); };
  }, []);
  // Press and hold to reveal; videos cannot start while shielded
  useEffect(() => {
    const zone = document.getElementById('blip-shield-zone');
    if (!on || !zone) return;
    let timer = 0;
    let held: Element | null = null;
    let swallow = false;
    zone.querySelectorAll('video').forEach((v) => v.pause());
    const down = (e: Event) => {
      const target = (e.target as Element).closest('p,img,video,.truncate');
      swallow = false;
      if (target) timer = window.setTimeout(() => { held = target; swallow = true; target.setAttribute('data-reveal', ''); }, 250);
    };
    const up = () => { window.clearTimeout(timer); held?.removeAttribute('data-reveal'); if (held instanceof HTMLVideoElement) held.pause(); held = null; };
    const click = (e: Event) => { if (swallow) { e.preventDefault(); e.stopPropagation(); swallow = false; } };
    const play = (e: Event) => { const v = e.target as HTMLVideoElement; if (!v.hasAttribute('data-reveal')) v.pause(); };
    const menu = (e: Event) => e.preventDefault();
    const events: [string, (e: Event) => void][] = [['pointerdown', down], ['pointerup', up], ['pointercancel', up], ['pointerleave', up], ['click', click], ['play', play], ['contextmenu', menu]];
    events.forEach(([name, fn]) => zone.addEventListener(name, fn, true));
    return () => { up(); events.forEach(([name, fn]) => zone.removeEventListener(name, fn, true)); };
  }, [on, chat, space]);
  // Shoulder Guard: faces are counted on the phone; no image is saved or sent
  useEffect(() => {
    if (!prefs.guard || !active || space || !chat || hidden || inCall) return;
    let stopped = false;
    let timer = 0;
    let stream: MediaStream | null = null;
    let detector: any = null;
    let seen = 0;
    (async () => {
      try {
        const base = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
        const lib = `${base}/vision_bundle.mjs`;
        const vision: any = await import(/* webpackIgnore: true */ lib);
        const files = await vision.FilesetResolver.forVisionTasks(`${base}/wasm`);
        detector = await vision.FaceDetector.createFromOptions(files, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite' }, runningMode: 'VIDEO' });
        if (stopped) return detector.close();
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        if (stopped) return stream.getTracks().forEach((t) => t.stop());
        const video = document.createElement('video');
        video.muted = true; video.playsInline = true; video.srcObject = stream;
        await video.play();
        if (stopped) return;
        timer = window.setInterval(() => {
          if (video.readyState < 2) return;
          const faces = detector.detectForVideo(video, performance.now()).detections.length;
          seen = faces > 1 ? seen + 1 : 0;
          if (seen === 2 && Date.now() > mutedUntil.current) setGuardAlert(true);
        }, 600);
      } catch {}
    })();
    return () => { stopped = true; window.clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); if (timer) detector?.close(); };
  }, [prefs.guard, active, space, chat, hidden, inCall]);
  return {
    prefs, save, on,
    cover: active && hidden && (on || auto),
    alert: active && guardAlert,
    toggle: () => { setGuardAlert(false); setManual(!on); },
    keepOn: () => { mutedUntil.current = Date.now() + 60000; setGuardAlert(false); setManual(true); },
    show: () => { mutedUntil.current = Date.now() + 60000; setGuardAlert(false); setManual(false); },
  };
}
type Shield = ReturnType<typeof useBlipShield>;
function ShieldButton({ shield }: { shield: Shield }) {
  return <button type="button" aria-label="Blip Shield" aria-pressed={shield.on} onClick={shield.toggle} className={`shrink-0 rounded-full px-3 py-2 text-[11px] font-bold ${shield.on ? 'bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]' : 'border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))]'}`}>{shield.on ? 'Shield on' : 'Shield'}</button>;
}
function ShieldSettings({ shield, chats, notify }: { shield: Shield; chats: string[]; notify: (message: string) => void }) {
  const { prefs, save } = shield;
  async function setGuard(wanted: boolean) {
    if (!wanted) return save({ ...prefs, guard: false });
    if (!window.confirm('Shoulder Guard uses your front camera while a chat is open to count faces. Images stay on your phone and are never saved or uploaded. Allow the camera?')) return;
    try {
      (await navigator.mediaDevices.getUserMedia({ video: true })).getTracks().forEach((t) => t.stop());
      save({ ...prefs, guard: true });
    } catch { notify('Camera not allowed. The rest of Blip Shield still works.'); }
  }
  const row = (label: string, checked: boolean, change: (value: boolean) => void) => <label key={label} className="flex items-center justify-between gap-3 py-1.5"><span>{label}</span><input type="checkbox" checked={checked} onChange={(e) => change(e.target.checked)} /></label>;
  return (
    <div className="space-y-1 rounded-2xl border border-[rgb(var(--bn-line))] p-3 text-[rgb(var(--bn-text))]">
      <h4 className="text-sm font-extrabold">Blip Shield</h4>
      <p className="text-[11px] text-[rgb(var(--bn-muted))]">Tap Shield in any chat or Blip Space to blur it. Press and hold to reveal.</p>
      {row('Auto shield all private chats', prefs.allPrivate, (v) => save({ ...prefs, allPrivate: v }))}
      {row('Auto shield Blip Space', prefs.space, (v) => save({ ...prefs, space: v }))}
      {!prefs.allPrivate && chats.length > 0 && <details><summary className="py-1.5">Auto shield selected chats ({prefs.chats.length})</summary>{chats.map((h) => row(`@${h}`, prefs.chats.includes(h), (v) => save({ ...prefs, chats: v ? [...prefs.chats, h] : prefs.chats.filter((x) => x !== h) })))}</details>}
      {row('Shoulder Guard (camera)', prefs.guard, setGuard)}
      <p className="text-[11px] text-[rgb(var(--bn-muted))]">This app does not send push notifications yet. Shield cannot guarantee nobody sees your screen. Shoulder Guard can miss people and uses battery. Web apps cannot block screenshots. These choices are saved on this device.</p>
    </div>
  );
}
// Contact info: shared media, storage, disappearing messages, lock, restrict, favourite, clear
type ChatSetting = { peer_id: string; favourite: boolean; locked: boolean; restricted: boolean; hide_media: boolean; cleared_at: string | null };
type Person = { id: string; full_name?: string | null; handle?: string | null; avatar_url?: string | null };
async function hashPin(userId: string, pin: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${userId}:${pin}`));
  return Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function checkPin(userId: string) {
  const key = `blip_pin_${userId}`;
  const saved = localStorage.getItem(key);
  const pin = window.prompt(saved ? 'Enter your chat lock PIN' : 'Create a chat lock PIN (4 or more digits)');
  if (!pin || (!saved && !/^\d{4,}$/.test(pin))) return false;
  const hash = await hashPin(userId, pin);
  if (!saved) localStorage.setItem(key, hash);
  return !saved || saved === hash;
}
function ContactInfo({ userId, person, onClose, onMessage, onCall }: { userId: string; person: Person; onClose: () => void; onMessage: () => void; onCall?: (type: 'audio' | 'video') => void }) {
  const [setting, setSetting] = useState<Omit<ChatSetting, 'peer_id'>>({ favourite: false, locked: false, restricted: false, hide_media: false, cleared_at: null });
  const [timer, setTimer] = useState(0);
  const [shared, setShared] = useState<{ id: number; body: string; media_url: string | null; created_at: string }[]>([]);
  const [size, setSize] = useState('');
  const [note, setNote] = useState('');
  const [low, high] = [userId, person.id].sort();
  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    (async () => {
      const [s, t, m] = await Promise.all([
        client.from('chat_settings').select('favourite,locked,restricted,hide_media,cleared_at').eq('peer_id', person.id).maybeSingle(),
        client.from('chat_timers').select('seconds').match({ low, high }).maybeSingle(),
        client.from('messages').select('id,body,media_url,created_at').or(`and(sender_id.eq.${userId},recipient_id.eq.${person.id}),and(sender_id.eq.${person.id},recipient_id.eq.${userId})`).order('created_at', { ascending: false }).limit(500),
      ]);
      if (s.data) setSetting(s.data);
      setTimer(t.data?.seconds || 0);
      const cleared = s.data?.cleared_at ? new Date(s.data.cleared_at).getTime() : 0;
      setShared((m.data || []).filter((x) => new Date(x.created_at).getTime() > cleared && (x.media_url || /https?:\/\//.test(x.body))));
      if (s.error) setNote('Run the chat settings SQL first.');
    })();
  }, [userId, person.id]);
  async function change(patch: Partial<Omit<ChatSetting, 'peer_id'>>) {
    if (!supabase) return;
    const next = { ...setting, ...patch };
    const { error } = await supabase.from('chat_settings').upsert({ user_id: userId, peer_id: person.id, ...next }, { onConflict: 'user_id,peer_id' });
    if (error) return setNote('That did not save.');
    setSetting(next); setNote('Saved.');
    window.dispatchEvent(new Event('blip-chat-settings'));
  }
  async function changeTimer(seconds: number) {
    if (!supabase) return;
    const { error } = await supabase.from('chat_timers').upsert({ low, high, seconds }, { onConflict: 'low,high' });
    if (error) return setNote('That did not save.');
    setTimer(seconds); setNote(seconds ? 'New messages will disappear for both of you.' : 'Disappearing messages off.');
  }
  const files = shared.filter((x) => x.media_url);
  const links = shared.flatMap((x) => x.body.match(/https?:\/\/\S+/g) || []);
  async function measure() {
    setSize('Checking...');
    const sizes = await Promise.all(files.map((f) => fetch(f.media_url!, { method: 'HEAD' }).then((r) => Number(r.headers.get('content-length')) || 0).catch(() => 0)));
    setSize(`${(sizes.reduce((a, b) => a + b, 0) / 1048576).toFixed(1)} MB in ${files.length} shared files`);
  }
  const card = 'rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-4';
  const toggle = (label: string, value: boolean, onChange: (v: boolean) => void) => <label className="flex items-center justify-between py-2 text-sm font-semibold">{label}<input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} /></label>;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[75] overflow-y-auto bg-[rgb(var(--bn-bg))] px-4 pb-10 pt-[calc(env(safe-area-inset-top)+12px)] text-[rgb(var(--bn-text))]">
      <div className="mx-auto max-w-xl space-y-3">
        <button type="button" onClick={onClose} className="rounded-full border border-[rgb(var(--bn-line))] px-4 py-2 text-xs font-bold">Back</button>
        <div className="text-center">
          {person.avatar_url && <img src={person.avatar_url} alt="" className="mx-auto h-28 w-28 rounded-full object-cover" />}
          <h2 className="mt-2 text-xl font-extrabold">{person.full_name || person.handle}</h2>
          <p className="text-xs text-[rgb(var(--bn-muted))]">@{person.handle}</p>
          <div className="mt-3 flex justify-center gap-2 text-xs font-bold">
            <button type="button" onClick={onMessage} className="rounded-full bg-[rgb(var(--bn-jade))] px-4 py-2 text-[rgb(var(--bn-on-jade))]">Message</button>
            {onCall && (['audio', 'video'] as const).map((t) => <button key={t} type="button" onClick={() => onCall(t)} className="rounded-full border border-[rgb(var(--bn-line))] px-4 py-2 capitalize">{t} call</button>)}
          </div>
        </div>
        {note && <p role="status" className="text-center text-xs font-bold text-[rgb(var(--bn-jade))]">{note}</p>}
        <section className={card}>
          <h3 className="text-sm font-bold">Media, links and docs ({files.length + links.length})</h3>
          {shared.length === 0 && <p className="mt-1 text-xs text-[rgb(var(--bn-muted))]">Nothing shared yet.</p>}
          {!setting.hide_media && <div className="mt-2 grid grid-cols-3 gap-2">{files.map((f) => <a key={f.id} href={f.media_url!} target="_blank" rel="noopener noreferrer" className="flex h-20 items-center justify-center overflow-hidden rounded-xl bg-[rgb(var(--bn-soft))] text-xs">{/\.(png|jpe?g|gif|webp)/i.test(f.media_url!) ? <img src={f.media_url!} alt="" className="h-full w-full object-cover" /> : 'File'}</a>)}</div>}
          {links.map((l, i) => <a key={i} href={l} target="_blank" rel="noopener noreferrer" className="mt-2 block truncate text-xs underline">{l}</a>)}
          {files.length > 0 && <button type="button" onClick={measure} className="mt-3 text-xs font-bold underline">{size || 'Check storage used'}</button>}
        </section>
        <section className={card}>
          {toggle('Show media from this chat', !setting.hide_media, (v) => change({ hide_media: !v }))}
          <label className="flex items-center justify-between py-2 text-sm font-semibold">Disappearing messages
            <select value={timer} onChange={(e) => changeTimer(Number(e.target.value))} className="bg-transparent text-xs"><option value={0}>Off</option><option value={86400}>24 hours</option><option value={604800}>7 days</option><option value={7776000}>90 days</option></select>
          </label>
          {toggle('Chat lock (PIN on this phone)', setting.locked, async (v) => { if (await checkPin(userId)) change({ locked: v }); else setNote('PIN not accepted.'); })}
          {toggle('Restrict: no badges or invites', setting.restricted, (v) => change({ restricted: v }))}
          {toggle('Favourite', setting.favourite, (v) => change({ favourite: v }))}
          <button type="button" onClick={() => window.confirm('Clear this chat for you? The other person keeps their copy.') && change({ cleared_at: new Date().toISOString() })} className="py-2 text-sm font-semibold text-red-500">Clear chat</button>
        </section>
      </div>
    </div>
  );
}
export default function BlipNuviaApp() {
  const [exploreTab, setExploreTab] = useState<'explore' | 'news'>('explore');
  const [savedProfileIds, setSavedProfileIds] = useState<string[]>([]);
  const openedProfileLink = useRef(false);
  const [storiesExpanded, setStoriesExpanded] = useState(false);
  const [seenStoryIds, setSeenStoryIds] = useState<string[]>([]);
  const [postDrawerOpen, setPostDrawerOpen] = useState(true);
  const [fullScreenTab, setFullScreenTab] = useState<'Following' | 'For You'>('For You');
  useEffect(() => {
    try { setPostDrawerOpen(localStorage.getItem('blipnuvia_post_drawer') !== 'closed'); } catch {}
  }, []);
  function togglePostDrawer() {
    const next = !postDrawerOpen;
    setPostDrawerOpen(next);
    try { localStorage.setItem('blipnuvia_post_drawer', next ? 'open' : 'closed'); } catch {}
  }
  const [screen, setScreen] = useState<Screen>('home');
  const [homeTab, setHomeTab] = useState<HomeTab>('For You');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState<SearchCategory>('Top');
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [focusDiscoverSearch, setFocusDiscoverSearch] = useState(false);
  const discoverSearchInputRef = useRef<HTMLInputElement | null>(null);
  const [showTopMoreMenu, setShowTopMoreMenu] = useState(false);
  const [liveSearchLoading, setLiveSearchLoading] = useState(false);
  const [liveSearchData, setLiveSearchData] = useState<{
    summary: string;
    relatedSearches: string[];
    items: Array<{
      title: string;
      snippet: string;
      category?: string;
      is_adult_only?: boolean;
      source?: string;
      url?: string;
    }>;
  } | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);
  useEffect(() => {
    if ((screen !== 'discover' && screen !== 'search') || !focusDiscoverSearch) return;
    const frame = window.requestAnimationFrame(() => {
      discoverSearchInputRef.current?.focus();
    });
    setFocusDiscoverSearch(false);
    return () => window.cancelAnimationFrame(frame);
  }, [screen, focusDiscoverSearch]);
  useEffect(() => {
    const q = debouncedSearchQuery;
    if ((screen !== 'discover' && screen !== 'search') || q.length < 2) {
      setLiveSearchData(null);
      setLiveSearchLoading(false);
      return;
    }
    const controller = new AbortController();
    setLiveSearchLoading(true);
    (async () => {
      try {
        const res = await fetch('/api/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ query: q, tab: searchCategory }),
        });
        const data = await res.json().catch(() => ({}));
        if (!controller.signal.aborted) {
          const rawErrText =
            typeof data?.error === 'string'
              ? data.error
              : typeof data?.summary === 'string'
              ? data.summary
              : '';
          const isQuotaLike =
            res.status === 429 ||
            /quota|exceeded|rate[- ]?limit|resource_exhausted|billing/i.test(rawErrText);
          if (res.ok && !isQuotaLike) {
            setLiveSearchData({
              summary: data.summary || '',
              relatedSearches: Array.isArray(data.relatedSearches) ? data.relatedSearches : [],
              items: Array.isArray(data.items) ? data.items : [],
            });
          } else {
            setLiveSearchData({
              summary: '',
              relatedSearches: [],
              items: Array.isArray(data.items) ? data.items : [],
            });
          }
        }
      } catch (err: unknown) {
        if (!controller.signal.aborted) {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setLiveSearchData({ summary: '', relatedSearches: [], items: [] });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLiveSearchLoading(false);
        }
      }
    })();
    return () => {
      controller.abort();
    };
  }, [debouncedSearchQuery, searchCategory, screen]);
  const topTabTouchStart = useRef<{ x: number; y: number } | null>(null);
  const homeTabs: HomeTab[] = ['For You', 'Following', 'Explore', 'Communities'];
  function handleHomeTabTouchStart(event: React.TouchEvent<HTMLElement>) {
    if (event.touches.length !== 1) {
      topTabTouchStart.current = null;
      return;
    }
    event.stopPropagation();
    topTabTouchStart.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  }
  function handleHomeTabTouchEnd(event: React.TouchEvent<HTMLElement>) {
    event.stopPropagation();
    const start = topTabTouchStart.current;
    topTabTouchStart.current = null;
    if (!start || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    setHomeTab((current) => {
      const index = homeTabs.indexOf(current);
      if (index < 0) return current;
      const nextIndex = Math.max(0, Math.min(homeTabs.length - 1, index + (dx < 0 ? 1 : -1)));
      const nextTab = homeTabs[nextIndex];
      if (nextTab !== 'Communities') setSelectedCommunityId(null);
      return nextTab;
    });
  }
  useEffect(() => {
    document.documentElement.style.minHeight = '100%';
    document.body.style.minHeight = '100%';
    document.body.style.margin = '0';
   document.body.style.height = '100dvh';
   document.body.style.overflow = 'hidden';
  }, []);
// Auth & User State
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [savedAccounts, setSavedAccounts] = useState<Array<{ email: string; handle: string; avatar: string; displayName: string }>>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authHandle, setAuthHandle] = useState('');
  const [authBirthDate, setAuthBirthDate] = useState('');
  const [authProfileType, setAuthProfileType] = useState<ProfileType>('Personal');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  // Real Database Records
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [likes, setLikes] = useState<PostLike[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [follows, setFollows] = useState<FollowItem[]>([]);
  const [savedPosts, setSavedPosts] = useState<SavedPost[]>([]);
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [allMessages, setMessages] = useState<MessageItem[]>([]);
  const [chatSettings, setChatSettings] = useState<ChatSetting[]>([]);
  const [chatsUnlocked, setChatsUnlocked] = useState(false);
  const [contactInfoFor, setContactInfoFor] = useState<string | null>(null);
  const messages = useMemo(() => allMessages.flatMap((m) => {
    const expires = (m as { expires_at?: string | null }).expires_at;
    if (expires && new Date(expires).getTime() <= Date.now()) return [];
    const other = (m as { recipient_id?: string | null }).recipient_id;
    const found = chatSettings.find((c) => c.peer_id === m.sender_id || c.peer_id === other);
    if (!found) return [m];
    if (found.cleared_at && new Date(m.created_at) <= new Date(found.cleared_at)) return [];
    if (found.locked && !chatsUnlocked) return [];
    return [{ ...m, media_url: found.hide_media ? null : m.media_url, read_at: found.restricted && m.sender_id === found.peer_id ? m.read_at || m.created_at : m.read_at }];
  }), [allMessages, chatSettings, chatsUnlocked]);
  const [liveNotifications, setLiveNotifications] = useState<NotificationItem[]>([]);
  const [connectionRequests, setConnectionRequests] = useState<Array<Record<string, unknown> & { id: string }>>([]);
  const [activeCall, setActiveCall] = useState<CallSessionRecord | null>(null);
  const [goLiveOpen, setGoLiveOpen] = useState(false);
  const [activeLiveSession, setActiveLiveSession] = useState<LiveSession | null>(null);
  const [callHistory, setCallHistory] = useState<CallSessionRecord[]>([]);
  const activeRealtimeChannelRef = useRef<ReturnType<NonNullable<typeof supabase>['channel']> | null>(null);
  const subscribedRealtimeUserRef = useRef<string | null>(null);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [communityMembers, setCommunityMembers] = useState<CommunityMember[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [dbError, setDbError] = useState('');
  // BLIPNUVIA SOUNDS STATE (Supabase public.sounds, sound_favorites, sound_usage_counts, private bucket)
  const [sounds, setSounds] = useState<SoundItem[]>([]);
  const [soundFavorites, setSoundFavorites] = useState<SoundFavorite[]>([]);
  const [soundUsageCounts, setSoundUsageCounts] = useState<Record<string, number>>({});
  const [recentSoundIds, setRecentSoundIds] = useState<string[]>([]);
  const [soundTab, setSoundTab] = useState<SoundTab>('Recommended');
  const [soundSearchQuery, setSoundSearchQuery] = useState('');
  const [activeSoundDetail, setActiveSoundDetail] = useState<SoundItem | null>(null);
  const [playingSoundId, setPlayingSoundId] = useState<string | null>(null);
  const [soundPlaybackLoadingId, setSoundPlaybackLoadingId] = useState<string | null>(null);
  const [signedSoundUrlCache, setSignedSoundUrlCache] = useState<
    Record<string, { url: string; expiresAt: number }>
  >({});
  const soundAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  // Sound Upload & Voice Clip Recording Modals
  const [showSoundUploadModal, setShowSoundUploadModal] = useState(false);
  const [soundUploadFile, setSoundUploadFile] = useState<File | null>(null);
  const [soundUploadTitle, setSoundUploadTitle] = useState('');
  const [soundUploadArtist, setSoundUploadArtist] = useState('');
  const [soundUploadCategory, setSoundUploadCategory] = useState('Original Audio');
  const [soundUploadDuration, setSoundUploadDuration] = useState<number>(0);
  const [soundUploadPreviewUrl, setSoundUploadPreviewUrl] = useState('');
  const [soundRightsConfirmed, setSoundRightsConfirmed] = useState(false);
  const [soundAllowReuse, setSoundAllowReuse] = useState(true);
  const [soundIsPublic, setSoundIsPublic] = useState(true);
  const [uploadingSound, setUploadingSound] = useState(false);
  const [soundUploadError, setSoundUploadError] = useState('');
  const soundFileInputRef = useRef<HTMLInputElement | null>(null);
  // Voice Clip Recorder State
  const [showVoiceSoundModal, setShowVoiceSoundModal] = useState(false);
  const [voiceClipState, setVoiceClipState] = useState<'idle' | 'recording' | 'paused' | 'recorded'>('idle');
  const [voiceClipSeconds, setVoiceClipSeconds] = useState(0);
  const [voiceClipBlob, setVoiceClipBlob] = useState<Blob | null>(null);
  const [voiceClipUrl, setVoiceClipUrl] = useState('');
  const [voiceClipMime, setVoiceClipMime] = useState<{ fullMime: string; baseMime: string; ext: string } | null>(null);
  const [voiceClipTitle, setVoiceClipTitle] = useState('');
  const [voiceClipAllowReuse, setVoiceClipAllowReuse] = useState(true);
  const [voiceClipRightsConfirmed, setVoiceClipRightsConfirmed] = useState(true);
  const [savingVoiceClip, setSavingVoiceClip] = useState(false);
  const [voiceClipError, setVoiceClipError] = useState('');
  const voiceClipRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceClipChunksRef = useRef<Blob[]>([]);
  const voiceClipTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Sound Reporting Modal State
  const [reportingSound, setReportingSound] = useState<SoundItem | null>(null);
  const [soundReportReason, setSoundReportReason] = useState('');
  const [submittingSoundReport, setSubmittingSoundReport] = useState(false);
  // Reposts, Polls, Collections & Privacy Preferences (persisted in localStorage)
  const [repostedIds, setRepostedIds] = useState<number[]>([]);
  const [userSettings, setUserSettings] = useState<UserSettingsState>(DEFAULT_USER_SETTINGS);
  const [activeSettingsSection, setActiveSettingsSection] = useState<string>('overview');
  const [newMutedKeyword, setNewMutedKeyword] = useState('');
  // Composer & Story Modal (Real File Upload + Camera + Drafts + Visibility + Hashtags/Mentions/Permissions + Sound)
  const [showComposer, setShowComposer] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [showCreator, setShowCreator] = useState(false);
  const [placedStickers, setPlacedStickers] = useState<PlacedSticker[]>([]);
  const [refreshStickersKey, setRefreshStickersKey] = useState(0);
  const [selectedGifUrl, setSelectedGifUrl] = useState<string | null>(null);
  const [selectedGifType, setSelectedGifType] = useState<'gifs' | 'stickers' | null>(null);
 const [publishingMenuOpen, setPublishingMenuOpen] = useState(false);
  const [composerMode, setComposerMode] = useState<'post' | 'story' | 'live'>('post');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postTag, setPostTag] = useState('Community');
  const [postType, setPostType] = useState<'text' | 'photo' | 'video'>('text');
  const [postVisibility, setPostVisibility] = useState<'public' | 'followers' | 'private'>('public');
  const [postAllowComments, setPostAllowComments] = useState(true);
  const [postAllowSharing, setPostAllowSharing] = useState(true);
  const [postLocationTag, setPostLocationTag] = useState('');
  const [postMediaUrl, setPostMediaUrl] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [postCommunityId, setPostCommunityId] = useState<string>('');
  const [composerSoundId, setComposerSoundId] = useState<string | null>(null);
  const [submittingPost, setSubmittingPost] = useState(false);
  const [drafts, setDrafts] = useState<PostDraft[]>([]);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const cameraVideoInputRef = useRef<HTMLInputElement | null>(null);
  // Story Viewer State
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);
  // Community Creation & Detail
  const [showCommunityModal, setShowCommunityModal] = useState(false);
  const [commName, setCommName] = useState('');
  const [commCategory, setCommCategory] = useState('Technology');
  const [commDesc, setCommDesc] = useState('');
  const [commRules, setCommRules] = useState('');
  const [selectedCommunityId, setSelectedCommunityId] = useState<number | null>(null);
  const [activeCommunityDetailId, setActiveCommunityDetailId] = useState<number | null>(null);
  // Public Profile & Social Modals + Profile Menu (Three Slanted Lines) + QR Code
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const [quickActionProfile, setQuickActionProfile] = useState<Profile | null>(null);
  const [contactInfoProfile, setContactInfoProfile] = useState<Profile | null>(null);
  const [contactMenuOpen, setContactMenuOpen] = useState(false);
  const [contactChatLocked, setContactChatLocked] = useState<Record<string, boolean>>({});
  const [contactChatRestricted, setContactChatRestricted] = useState<Record<string, boolean>>({});
  const [avatarUploading, setAvatarUploading] = useState(false);
  const profileAvatarInputRef = useRef<HTMLInputElement | null>(null);
  const [profileTab, setProfileTab] = useState<
    'posts' | 'videos' | 'saved' | 'liked' | 'photos' | 'communities' | 'about' | 'private' | 'reposts'
  >('posts');
  const [followModalMode, setFollowModalMode] = useState<'followers' | 'following' | null>(null);
  const [followModalTargetId, setFollowModalTargetId] = useState<string | null>(null);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [qrScanResult, setQrScanResult] = useState('');
  const [qrAccent, setQrAccent] = useState<'00E5FF' | '8B5CF6' | 'F59E0B'>('00E5FF');
  const qrVideoRef = useRef<HTMLVideoElement | null>(null);
  const qrStreamRef = useRef<MediaStream | null>(null);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showSwitchAccountModal, setShowSwitchAccountModal] = useState(false);
  const [shareToast, setShareToast] = useState<string>('');
  // Comments & Replies & Post Menu
  const [openCommentsPostId, setOpenCommentsPostId] = useState<number | null>(null);
  const [openMenuPostId, setOpenMenuPostId] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');
  const [replyingToCommentId, setReplyingToCommentId] = useState<number | null>(null);
  // Inbox & Enhanced Chat Controls
  const [inboxSection, setInboxSection] = useState<'chats' | 'contacts' | 'calls' | 'video'>('chats');
const [inboxSearchQuery, setInboxSearchQuery] = useState('');
  const [chatsSearchQuery, setChatsSearchQuery] = useState('');
  const [blipSpaceSearchQuery, setBlipSpaceSearchQuery] = useState('');
  const [conversationFilter, setConversationFilter] = useState<'all' | 'personal' | 'groups' | 'unanswered' | 'unread' | 'starred' | 'archived' | 'favourites'>('all');
  const [showChatSearch, setShowChatSearch] = useState(false);
  const [showRequests, setShowRequests] = useState(false);
  const [requestState, setRequestState] = useState<Record<string, { status: string; updated_at: string }>>({});
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [archivedChats, setArchivedChats] = useState<string[]>([]);
  const [favouriteChats, setFavouriteChats] = useState<string[]>([]);
  const [starredChats, setStarredChats] = useState<string[]>([]);
  const [showInboxSearch, setShowInboxSearch] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showNewContactForm, setShowNewContactForm] = useState(false);
  const [newContactFirstName, setNewContactFirstName] = useState('');
  const [newContactLastName, setNewContactLastName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactCountryCode, setNewContactCountryCode] = useState('+234');
  const [newContactUsername, setNewContactUsername] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [savedLocalContacts, setSavedLocalContacts] = useState<Array<{ id: string; firstName: string; lastName: string; phone: string; username: string; email: string }>>([]);
  const [blipSpaceFilter, setBlipSpaceFilter] = useState<'all' | 'blipnuvia' | 'phone' | 'favourites'>('all');
  const [callHistoryFilter, setCallHistoryFilter] = useState<'all' | 'missed' | 'incoming' | 'outgoing'>('all');
  const [activeConversationHandle, setActiveConversationHandle] = useState<string>('');
  const [msgRecipientHandle, setMsgRecipientHandle] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgAttachmentFile, setMsgAttachmentFile] = useState<File | null>(null);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [showChatPlusMenu, setShowChatPlusMenu] = useState(false);
  const [showChatStickers, setShowChatStickers] = useState(false);
  const [showChatThreeDotMenu, setShowChatThreeDotMenu] = useState(false);
  const [showChatComposer, setShowChatComposer] = useState(false);
  const [chatComposerQuery, setChatComposerQuery] = useState('');
  const [showBlipSpaceManagementMenu, setShowBlipSpaceManagementMenu] = useState(false);
  const [showSharePostToChatModal, setShowSharePostToChatModal] = useState(false);
  const [chatCallNotice, setChatCallNotice] = useState<'voice' | 'video' | null>(null);
  const [pinnedChats, setPinnedChats] = useState<string[]>([]);
  const [mutedMessageChats, setMutedMessageChats] = useState<string[]>([]);
  const [mutedCallChats, setMutedCallChats] = useState<string[]>([]);
  const [blockedHandles, setBlockedHandles] = useState<string[]>([]);
  const [chatWallpapers, setChatWallpapers] = useState<Record<string, string>>({});
  const [showWallpaperPicker, setShowWallpaperPicker] = useState(false);
  const [localChatAttachments, setLocalChatAttachments] = useState<
    Record<string, LocalChatAttachment[]>
  >({});
  // Chat Voice Note Recording
  const [isRecordingChatVoice, setIsRecordingChatVoice] = useState(false);
  const [chatVoiceBlob, setChatVoiceBlob] = useState<Blob | null>(null);
  const [chatVoiceUrl, setChatVoiceUrl] = useState<string>('');
  const [chatVoiceSeconds, setChatVoiceSeconds] = useState(0);
  const chatMediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chatAudioChunksRef = useRef<Blob[]>([]);
  const chatVoiceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const msgPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const msgCameraInputRef = useRef<HTMLInputElement | null>(null);
  const msgVideoInputRef = useRef<HTMLInputElement | null>(null);
  const msgDocInputRef = useRef<HTMLInputElement | null>(null);
  // Profile / Settings Edit (with Avatar & Cover Upload + Profile Type)
  const [editFullName, setEditFullName] = useState('');
  const [editHandle, setEditHandle] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editProfileType, setEditProfileType] = useState<ProfileType>('Personal');
  const [editAbout, setEditAbout] = useState('');
  const [editWebsite, setEditWebsite] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  // Live profile banner selection, pending upload, preview, and persisted profile values.
  const [profileBannerMode, setProfileBannerMode] = useState<'static' | 'live'>('static');
  const [profileBannerVideo, setProfileBannerVideo] = useState<File | null>(null);
  const [profileBannerVideoPreview, setProfileBannerVideoPreview] = useState<string>('');
  const [profileBannerVideoError, setProfileBannerVideoError] = useState<string>('');
  const [profileBannerVideoLoading, setProfileBannerVideoLoading] = useState(false);
  const profileBannerVideoInputRef = useRef<HTMLInputElement | null>(null);
  const profileBannerVideoPreviewRef = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    return () => {
      if (profileBannerVideoPreview) URL.revokeObjectURL(profileBannerVideoPreview);
    };
  }, [profileBannerVideoPreview]);
  const PROFILE_BANNER_VIDEO_MAX_DURATION = 15;
  const PROFILE_BANNER_VIDEO_MAX_SIZE = Number(process.env.NEXT_PUBLIC_PROFILE_BANNER_MAX_SIZE_BYTES) || 50 * 1024 * 1024;
  const [coverCropZoom, setCoverCropZoom] = useState(1);
  const [coverCropX, setCoverCropX] = useState(50);
  const [coverCropY, setCoverCropY] = useState(50);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedBanner, setSettingsSavedBanner] = useState('');
  const [activeInfoView, setActiveInfoView] = useState<'about' | 'features' | 'guidelines' | 'safety' | 'support' | 'privacy' | 'terms' | 'deletion'>('about');
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [deleteAccountText, setDeleteAccountText] = useState('');
  const [deleteAccountBusy, setDeleteAccountBusy] = useState(false);
  const [messageEditId, setMessageEditId] = useState<number | null>(null);
  const [messageEditBody, setMessageEditBody] = useState('');
  const [undoMessage, setUndoMessage] = useState<{ id: number; body: string } | null>(null);
  const undoMessageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // BlipNuvia AI State (Unified Composer with + Menu: Voice Note, Photos, Videos, Files)
  const [aiMessages, setAiMessages] = useState<
    {
      role: 'user' | 'assistant';
      text: string;
      imagePreview?: string;
      videoPreview?: string;
      fileName?: string;
      hasAudio?: boolean;
    }[]
  >([]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [showAiPlusMenu, setShowAiPlusMenu] = useState(false);
  const [aiImageFile, setAiImageFile] = useState<File | null>(null);
  const [aiImagePreview, setAiImagePreview] = useState<string>('');
  const [aiVideoFile, setAiVideoFile] = useState<File | null>(null);
  const [aiVideoPreview, setAiVideoPreview] = useState<string>('');
  const [aiDocFile, setAiDocFile] = useState<File | null>(null);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string>('');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const aiImageInputRef = useRef<HTMLInputElement | null>(null);
  const aiVideoInputRef = useRef<HTMLInputElement | null>(null);
  const aiDocInputRef = useRef<HTMLInputElement | null>(null);
  // COMPLETE VIDEO CREATION, EDITING STUDIO & PUBLISHING PIPELINE STATE
  type EditorStage = 'create' | 'edit' | 'publish';
  type EditorToolTab = 'sound' | 'text' | 'stickers' | 'filters' | 'effects' | 'voiceover' | 'trim' | 'audio';
  const [editorStage, setEditorStage] = useState<EditorStage>('create');
  const [editorToolTab, setEditorToolTab] = useState<EditorToolTab>('sound');
  const [editorVideoFile, setEditorVideoFile] = useState<File | null>(null);
  const [editorVideoPreview, setEditorVideoPreview] = useState<string>('');
  const [editorVideoDuration, setEditorVideoDuration] = useState<number>(0);
  const [editorCurrentTime, setEditorCurrentTime] = useState<number>(0);
  const [editorIsPlaying, setEditorIsPlaying] = useState<boolean>(false);
  // Camera Recording inside Stage 1
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraFacingMode, setCameraFacingMode] = useState<'user' | 'environment'>('environment');
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [videoRecordSeconds, setVideoRecordSeconds] = useState(0);
  const [cameraError, setCameraError] = useState('');
  const liveCameraVideoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const videoMediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoRecordedChunksRef = useRef<Blob[]>([]);
  const videoRecordTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Editor Studio Controls (Stage 2)
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(0);
  const [filterId, setFilterId] = useState<string>('none');
  const [effectId, setEffectId] = useState<string>('none');
  const [textOverlays, setTextOverlays] = useState<VideoTextOverlay[]>([]);
  const [activeTextId, setActiveTextId] = useState<string | null>(null);
  const [newOverlayText, setNewOverlayText] = useState('');
  const [stickers, setStickers] = useState<VideoStickerOverlay[]>([]);
  const [selectedSoundId, setSelectedSoundId] = useState<string | null>(null);
  const [selectedSoundAudioUrl, setSelectedSoundAudioUrl] = useState<string>('');
  const [originalVolume, setOriginalVolume] = useState<number>(1);
  const [soundVolume, setSoundVolume] = useState<number>(0.85);
  const [voiceoverVolume, setVoiceoverVolume] = useState<number>(1);
  const [soundStartOffset, setSoundStartOffset] = useState<number>(0);
  // Voice-over inside Video Editor
  const [isRecordingEditorVO, setIsRecordingEditorVO] = useState(false);
  const [editorVOSeconds, setEditorVOSeconds] = useState(0);
  const [editorVOBlob, setEditorVOBlob] = useState<Blob | null>(null);
  const [editorVOUrl, setEditorVOUrl] = useState<string>('');
  const [editorVOError, setEditorVOError] = useState('');
  const editorVORecorderRef = useRef<MediaRecorder | null>(null);
  const editorVOChunksRef = useRef<Blob[]>([]);
  const editorVOTimerRef = useRef<NodeJS.Timeout | null>(null);
  // In-Editor Add Sound Drawer
  const [showEditorSoundSheet, setShowEditorSoundSheet] = useState(false);
  const [editorSoundTab, setEditorSoundTab] = useState<SoundTab>('Recommended');
  const [editorSoundSearch, setEditorSoundSearch] = useState('');
  // Undo / Redo History Stacks
  const [editorUndoStack, setEditorUndoStack] = useState<VideoEditorSnapshot[]>([]);
  const [editorRedoStack, setEditorRedoStack] = useState<VideoEditorSnapshot[]>([]);
  // Publishing Preparation (Stage 3 & 4)
  const [editorCaption, setEditorCaption] = useState('');
  const [editorHashtags, setEditorHashtags] = useState('');
  const [editorTag, setEditorTag] = useState('Creativity');
  const [editorVisibility, setEditorVisibility] = useState<'public' | 'followers' | 'private'>('public');
  const [editorAllowComments, setEditorAllowComments] = useState(true);
  const [editorAllowSharing, setEditorAllowSharing] = useState(true);
  const [editorLocationTag, setEditorLocationTag] = useState('');
  const [editorCommunityId, setEditorCommunityId] = useState('');
  const [editorCoverFrameTime, setEditorCoverFrameTime] = useState<number>(0);
  const [editorCoverDataUrl, setEditorCoverDataUrl] = useState<string>('');
  const [videoDrafts, setVideoDrafts] = useState<VideoProjectDraft[]>([]);
  const [publishingEditedVideo, setPublishingEditedVideo] = useState(false);
  const [editorPublishStatus, setEditorPublishStatus] = useState('');
  const editorInputRef = useRef<HTMLInputElement | null>(null);
  const editorPreviewVideoRef = useRef<HTMLVideoElement | null>(null);
  const editorPreviewSoundAudioRef = useRef<HTMLAudioElement | null>(null);
  const editorPreviewVOAudioRef = useRef<HTMLAudioElement | null>(null);
  // Restored state from the earlier BlipNuvia source: reporting, comment controls, downloads and immersive video.
  const [fullScreenVideoPostId, setFullScreenVideoPostId] = useState<number | null>(null);
  const [videoPlaybackSpeed, setVideoPlaybackSpeed] = useState<number>(1);
  const [downloadingPostId, setDownloadingPostId] = useState<number | null>(null);
  const [shareModalPost, setShareModalPost] = useState<Post | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const [hiddenPostIds, setHiddenPostIds] = useState<number[]>([]);
  const [mutedCreatorIds, setMutedCreatorIds] = useState<string[]>([]);
  const [commentLikes, setCommentLikes] = useState<{ comment_id: number; user_id: string }[]>([]);
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingCommentBody, setEditingCommentBody] = useState('');
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [editorAllowDownloads, setEditorAllowDownloads] = useState<boolean>(true);
  const [postAllowDownloads, setPostAllowDownloads] = useState<boolean>(true);
const [reportTarget, setReportTarget] = useState<{
    type: 'post' | 'comment' | 'user';
    id: string;
    label: string;
  } | null>(null);
const lastTapTimeRef = useRef<Record<number, number>>({});
  // Restored handlers from the earlier BlipNuvia source.
  async function handleDownloadMedia(post: Post) {
    if (post.allow_downloads === false) {
      showToast('The creator has restricted downloads for this content.');
      return;
    }
    if (!post.media_url) {
      showToast('No downloadable media attached to this post.');
      return;
    }
    setDownloadingPostId(post.id);
    try {
      const response = await fetch(post.media_url);
      if (!response.ok) throw new Error('Network download failed.');
      const blob = await response.blob();
      const ext = post.type === 'video' ? 'mp4' : 'jpg';
      const safeTitle = (post.title || post.tag || 'blipnuvia')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 28);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeTitle}-${post.id}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Saved to your device.');
    } catch {
      showToast('Direct download blocked by browser CORS; opening media in new tab.');
      window.open(post.media_url, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloadingPostId(null);
    }
  }
  function handleVideoDoubleTap(postId: number) {
    const now = Date.now();
    const last = lastTapTimeRef.current[postId] || 0;
    if (now - last < 320) {
      const alreadyLiked = Boolean(
        userId && likes.some((l) => l.post_id === postId && l.user_id === userId)
      );
      if (!alreadyLiked) {
        handleToggleLike(postId);
      }
      showToast('Liked!');
    }
    lastTapTimeRef.current[postId] = now;
  }
  async function handleToggleCommentLike(commentId: number) {
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    const exists = commentLikes.some((cl) => cl.comment_id === commentId && cl.user_id === userId);
    if (exists) {
      await supabase
        .from('comment_likes')
        .delete()
        .eq('comment_id', commentId)
        .eq('user_id', userId);
      setCommentLikes((prev) =>
        prev.filter((cl) => !(cl.comment_id === commentId && cl.user_id === userId))
      );
    } else {
      await supabase.from('comment_likes').insert({ comment_id: commentId, user_id: userId });
      setCommentLikes((prev) => [...prev, { comment_id: commentId, user_id: userId }]);
    }
  }
  async function handleSaveEditedComment(commentId: number) {
    if (!supabase || !userId || !editingCommentBody.trim()) return;
    await supabase
      .from('comments')
      .update({ body: editingCommentBody.trim() })
      .eq('id', commentId)
      .eq('author_id', userId);
    setEditingCommentId(null);
    setEditingCommentBody('');
    await loadAllData(userId);
  }
  async function handleDeleteComment(commentId: number) {
    if (!supabase || !userId) return;
    await supabase.from('comments').delete().eq('id', commentId);
    await loadAllData(userId);
  }
  async function handleSubmitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId || !reportTarget || !reportReason.trim()) {
      setShowAuthModal(true);
      return;
    }
    setSubmittingReport(true);
    try {
      const { error } = await supabase.from('content_reports').insert({
        reporter_id: userId,
        target_type: reportTarget.type,
        target_id: reportTarget.id,
        reason: reportReason.trim(),
      });
      if (error) throw error;
      setReportTarget(null);
      setReportReason('');
      showToast('Report submitted for moderation review.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Could not submit report.');
    } finally {
      setSubmittingReport(false);
    }
  }
  function handleExportUserData() {
    if (!userId) {
      setShowAuthModal(true);
      return;
    }
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      account: { id: userId, email: userEmail, profile: currentUserProfile },
      posts: myPosts,
      comments: comments.filter((c) => c.author_id === userId),
      likes: likes.filter((l) => l.user_id === userId),
      savedPosts: savedPosts.filter((s) => s.user_id === userId),
      settings: userSettings,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blipnuvia-data-export-${userId.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Your BlipNuvia data archive has been downloaded.');
  }
  const profileMap = useMemo(() => {
    const map: Record<string, Profile> = {};
    profiles.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [profiles]);
  useEffect(() => {
    setChatSettings([]); setChatsUnlocked(false);
    if (!supabase || !userId) return;
    const client = supabase;
    const load = () => { client.from('chat_settings').select('peer_id,favourite,locked,restricted,hide_media,cleared_at').then(({ data }) => { if (data) setChatSettings(data); }); };
    const relock = () => { if (document.visibilityState === 'hidden') setChatsUnlocked(false); };
    load();
    window.addEventListener('blip-chat-settings', load);
    document.addEventListener('visibilitychange', relock);
    return () => { window.removeEventListener('blip-chat-settings', load); document.removeEventListener('visibilitychange', relock); };
  }, [userId]);
  // Seen stories are remembered per account on this device
  useEffect(() => {
    try { setSeenStoryIds(JSON.parse(localStorage.getItem(`blip_seen_stories_${userId || 'guest'}`) || '[]')); } catch { setSeenStoryIds([]); }
  }, [userId]);
  useEffect(() => {
    if (!activeStory) return;
    const id = String(activeStory.id);
    setSeenStoryIds((ids) => {
      if (ids.includes(id)) return ids;
      const next = [...ids, id].slice(-500);
      try { localStorage.setItem(`blip_seen_stories_${userId || 'guest'}`, JSON.stringify(next)); } catch {}
      return next;
    });
  }, [activeStory, userId]);
  const activeStories = useMemo(
    () =>
      stories.filter(
        (story) =>
          isStoryWithin24Hours(story) &&
          Boolean(profileMap[story.author_id]) &&
          Boolean(profileMap[story.author_id]?.full_name || profileMap[story.author_id]?.handle)
      ),
    [stories, profileMap]
  );
  const activeStoryGroups = useMemo(() => {
    const byAuthor = new Map<string, { authorId: string; profile: Profile | null; stories: StoryItem[] }>();
    for (const story of activeStories) {
      const authorId = story.author_id;
      if (!byAuthor.has(authorId)) {
        byAuthor.set(authorId, {
          authorId,
          profile: profileMap[authorId] || null,
          stories: [],
        });
      }
      byAuthor.get(authorId)!.stories.push(story);
    }
    const groups = Array.from(byAuthor.values());
    groups.forEach((group) => {
      group.stories.sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
    });
    groups.sort((a, b) => {
      if (a.authorId === userId) return -1;
      if (b.authorId === userId) return 1;
      const aLatest = new Date(a.stories[a.stories.length - 1]?.created_at || 0).getTime();
      const bLatest = new Date(b.stories[b.stories.length - 1]?.created_at || 0).getTime();
      return bLatest - aLatest;
    });
    return groups;
  }, [activeStories, profileMap, userId]);
  const activeStoryAuthorIds = useMemo(
    () => new Set(activeStoryGroups.map((group) => group.authorId)),
    [activeStoryGroups]
  );
  // The current source exposes the active live room, but does not load a public live-session list.
  // Keep LIVE indicators truthful and show one only for a session this client actually hosts.
  const liveHostIds = useMemo(
    () => new Set(activeLiveSession?.host_id ? [activeLiveSession.host_id] : []),
    [activeLiveSession]
  );
  useEffect(() => {
    const pruneExpiredStories = () => {
      const now = Date.now();
      setStories((current) => {
        const expiredIds = current.filter((story) => !isStoryWithin24Hours(story, now)).map((story) => story.id);
        if (expiredIds.length && supabase) {
          void supabase.from('stories').delete().in('id', expiredIds);
        }
        return current.filter((story) => isStoryWithin24Hours(story, now));
      });
      setActiveStory((current) => current && !isStoryWithin24Hours(current, now) ? null : current);
    };
    pruneExpiredStories();
    const interval = window.setInterval(pruneExpiredStories, 60 * 1000);
    return () => window.clearInterval(interval);
  }, []);
  useEffect(() => {
    if (activeStory && !isStoryWithin24Hours(activeStory)) setActiveStory(null);
  }, [activeStory]);
  const handleToProfileMap = useMemo(() => {
    const map: Record<string, Profile> = {};
    profiles.forEach((p) => {
      if (p.handle) {
        map[p.handle.toLowerCase()] = p;
      }
    });
    return map;
  }, [profiles]);
  const communityMap = useMemo(() => {
    const map: Record<number, Community> = {};
    communities.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [communities]);
  const soundMap = useMemo(() => {
    const map: Record<string, SoundItem> = {};
    sounds.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [sounds]);
  const favoriteSoundIds = useMemo(() => {
    if (!userId) return new Set<string>();
    return new Set(
      soundFavorites.filter((f) => f.user_id === userId).map((f) => f.sound_id)
    );
  }, [soundFavorites, userId]);
  const currentUserProfile = userId ? profileMap[userId] || null : null;
  useEffect(() => {
    try {
      const stored = localStorage.getItem('blipnuvia.savedAccounts');
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setSavedAccounts(parsed.filter((item): item is { email: string; handle: string; avatar: string; displayName: string } =>
            Boolean(item && typeof item.email === 'string' && typeof item.handle === 'string' && typeof item.avatar === 'string' && typeof item.displayName === 'string')
          ));
        }
      }
    } catch {
      setSavedAccounts([]);
    }
  }, []);
  useEffect(() => {
    if (!userEmail || !currentUserProfile) return;
    const account = {
      email: userEmail,
      handle: currentUserProfile.handle || '',
      avatar: currentUserProfile.avatar_url || '',
      displayName: currentUserProfile.full_name || userEmail,
    };
    setSavedAccounts((current) => {
      const next = [account, ...current.filter((item) => item.email.toLowerCase() !== userEmail.toLowerCase())].slice(0, 5);
      try { localStorage.setItem('blipnuvia.savedAccounts', JSON.stringify(next)); } catch { /* Storage may be unavailable. */ }
      return next;
    });
  }, [userEmail, currentUserProfile]);
  // Load local persistence (drafts, video drafts, recent sounds, settings, reposts, chat preferences)
  useEffect(() => {
    try {
      const rawDrafts = localStorage.getItem('discovery_post_drafts');
      if (rawDrafts) setDrafts(JSON.parse(rawDrafts));
      const rawVideoDrafts = localStorage.getItem('discovery_video_editor_drafts');
      if (rawVideoDrafts) setVideoDrafts(JSON.parse(rawVideoDrafts));
      const rawRecentSounds = localStorage.getItem('discovery_recent_sounds');
      if (rawRecentSounds) setRecentSoundIds(JSON.parse(rawRecentSounds));
      const rawSettings = localStorage.getItem('discovery_user_settings');
      if (rawSettings) {
        setUserSettings({ ...DEFAULT_USER_SETTINGS, ...JSON.parse(rawSettings) });
      }
      const rawReposts = localStorage.getItem('discovery_reposts');
      if (rawReposts) setRepostedIds(JSON.parse(rawReposts));
      const rawChatPrefs = localStorage.getItem('discovery_chat_prefs');
      if (rawChatPrefs) {
        const parsed = JSON.parse(rawChatPrefs);
        if (Array.isArray(parsed.pinnedChats)) setPinnedChats(parsed.pinnedChats);
        if (Array.isArray(parsed.starredChats)) setStarredChats(parsed.starredChats);
        if (Array.isArray(parsed.archivedChats)) setArchivedChats(parsed.archivedChats);
        if (Array.isArray(parsed.favouriteChats)) setFavouriteChats(parsed.favouriteChats);
        if (Array.isArray(parsed.mutedMessageChats)) setMutedMessageChats(parsed.mutedMessageChats);
        if (Array.isArray(parsed.mutedCallChats)) setMutedCallChats(parsed.mutedCallChats);
        if (Array.isArray(parsed.blockedHandles)) setBlockedHandles(parsed.blockedHandles);
        if (parsed.chatWallpapers) setChatWallpapers(parsed.chatWallpapers);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);
  function recordRecentSound(soundId: string) {
    setRecentSoundIds((prev) => {
      const next = [soundId, ...prev.filter((id) => id !== soundId)].slice(0, 20);
      try {
        localStorage.setItem('discovery_recent_sounds', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }
  // Saved in the account's auth metadata, so no database change is needed.
  async function chooseAppearance(mode: Appearance) {
    applyAppearance(mode);
    if (!supabase || !userId) return;
    const { error } = await supabase.auth.updateUser({ data: { appearance: mode } });
    if (error) {
      setSettingsSavedBanner('Saved on this phone only. Could not save to your account.');
      setTimeout(() => setSettingsSavedBanner(''), 4000);
    }
  }
  function updateUserSettings(patch: Partial<UserSettingsState>) {
    setUserSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem('discovery_user_settings', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }
  function persistChatPrefs(next: {
    pinnedChats?: string[];
    starredChats?: string[];
    archivedChats?: string[];
    favouriteChats?: string[];
    mutedMessageChats?: string[];
    mutedCallChats?: string[];
    blockedHandles?: string[];
    chatWallpapers?: Record<string, string>;
  }) {
    const payload = {
      pinnedChats: next.pinnedChats ?? pinnedChats,
      starredChats: next.starredChats ?? starredChats,
      archivedChats: next.archivedChats ?? archivedChats,
      favouriteChats: next.favouriteChats ?? favouriteChats,
      mutedMessageChats: next.mutedMessageChats ?? mutedMessageChats,
      mutedCallChats: next.mutedCallChats ?? mutedCallChats,
      blockedHandles: next.blockedHandles ?? blockedHandles,
      chatWallpapers: next.chatWallpapers ?? chatWallpapers,
    };
    try {
      localStorage.setItem('discovery_chat_prefs', JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }
  function saveDraftsToStorage(nextDrafts: PostDraft[]) {
    setDrafts(nextDrafts);
    try {
      localStorage.setItem('discovery_post_drafts', JSON.stringify(nextDrafts));
    } catch {
      // Ignore storage errors
    }
  }
  function saveVideoDraftsToStorage(nextDrafts: VideoProjectDraft[]) {
    setVideoDrafts(nextDrafts);
    try {
      localStorage.setItem('discovery_video_editor_drafts', JSON.stringify(nextDrafts));
    } catch {
      // Ignore storage errors
    }
  }
  function showToast(msg: string) {
    setShareToast(msg);
    setTimeout(() => setShareToast(''), 2800);
  }
  async function uploadFileToSupabaseStorage(file: File, folder: string): Promise<string> {
    if (!supabase || !userId) {
      throw new Error('Sign in required to upload media.');
    }
    const ext = file.name.split('.').pop() || 'bin';
    const safeName = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from('blipnuvia-media')
      .upload(safeName, file, {
        cacheControl: '3600',
        upsert: false,
      });
    if (uploadErr) {
      throw new Error(
        `Storage upload failed (${uploadErr.message}). Ensure the "blipnuvia-media" public bucket and policies exist in Supabase.`
      );
    }
    const { data } = supabase.storage.from('blipnuvia-media').getPublicUrl(safeName);
    if (!data?.publicUrl) {
      throw new Error('Could not resolve uploaded file URL.');
    }
    return data.publicUrl;
  }
  // PRIVATE SOUNDS BUCKET SIGNED URL HELPER (blipnuvia-sounds-private)
  async function getSignedSoundPlaybackUrl(sound: SoundItem, forceRefresh = false): Promise<string> {
    if (!supabase) {
      throw new Error('Supabase client is not configured.');
    }
    const cached = signedSoundUrlCache[sound.id];
    if (!forceRefresh && cached && cached.expiresAt > Date.now() + 15000) {
      return cached.url;
    }
    const expiresInSeconds = 600;
    const { data, error } = await supabase.storage
      .from('blipnuvia-sounds-private')
      .createSignedUrl(sound.storage_path, expiresInSeconds);
    if (error || !data?.signedUrl) {
      throw new Error(
        error?.message || 'Unable to generate temporary playback link for this sound.'
      );
    }
    setSignedSoundUrlCache((prev) => ({
      ...prev,
      [sound.id]: {
        url: data.signedUrl,
        expiresAt: Date.now() + expiresInSeconds * 1000,
      },
    }));
    return data.signedUrl;
  }
  function canUseSoundInCreation(sound: SoundItem): { allowed: boolean; reason?: string } {
    if (sound.moderation_status && sound.moderation_status !== 'approved') {
      return {
        allowed: false,
        reason: `This sound is currently ${sound.moderation_status} and cannot be attached.`,
      };
    }
    if (sound.creator_id !== userId) {
      if (sound.is_public === false) {
        return { allowed: false, reason: 'This is a private sound.' };
      }
      if (sound.allow_reuse === false) {
        return {
          allowed: false,
          reason: 'The original creator disabled reuse for this sound.',
        };
      }
    }
    return { allowed: true };
  }
  async function handleTogglePlaySound(sound: SoundItem) {
    if (playingSoundId === sound.id) {
      if (soundAudioPlayerRef.current) {
        soundAudioPlayerRef.current.pause();
      }
      setPlayingSoundId(null);
      return;
    }
    setSoundPlaybackLoadingId(sound.id);
    try {
      const signedUrl = await getSignedSoundPlaybackUrl(sound);
      if (!soundAudioPlayerRef.current) {
        soundAudioPlayerRef.current = new Audio();
      }
      const audioEl = soundAudioPlayerRef.current;
      audioEl.pause();
      audioEl.src = signedUrl;
      audioEl.onended = () => setPlayingSoundId(null);
      audioEl.onerror = async () => {
        try {
          const refreshed = await getSignedSoundPlaybackUrl(sound, true);
          audioEl.src = refreshed;
          await audioEl.play();
        } catch {
          setPlayingSoundId(null);
          showToast('Sound playback failed or link expired.');
        }
      };
      await audioEl.play();
      setPlayingSoundId(sound.id);
      recordRecentSound(sound.id);
    } catch (err: unknown) {
      setPlayingSoundId(null);
      showToast(err instanceof Error ? err.message : 'Could not play sound.');
    } finally {
      setSoundPlaybackLoadingId(null);
    }
  }
  async function handleToggleFavoriteSound(soundId: string) {
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    const existing = soundFavorites.find(
      (f) => f.sound_id === soundId && f.user_id === userId
    );
    if (existing) {
      const { error } = await supabase
        .from('sound_favorites')
        .delete()
        .eq('sound_id', soundId)
        .eq('user_id', userId);
      if (error) {
        showToast(`Could not remove favorite: ${error.message}`);
        return;
      }
      showToast('Removed from Favorite Sounds.');
    } else {
      const { error } = await supabase.from('sound_favorites').insert({
        sound_id: soundId,
        user_id: userId,
      });
      if (error) {
        showToast(`Could not save favorite: ${error.message}`);
        return;
      }
      showToast('Saved to Favorite Sounds.');
    }
    await loadAllData(userId);
  }
  async function handleDeleteOwnSound(sound: SoundItem) {
    if (!supabase || !userId || sound.creator_id !== userId) {
      showToast('You can only delete sounds you created.');
      return;
    }
    const { error: storageErr } = await supabase.storage
      .from('blipnuvia-sounds-private')
      .remove([sound.storage_path]);
    if (storageErr) {
      showToast(
        `Storage deletion failed (${storageErr.message}). Sound record was not removed.`
      );
      return;
    }
    const { error: dbErr } = await supabase
      .from('sounds')
      .delete()
      .eq('id', sound.id)
      .eq('creator_id', userId);
    if (dbErr) {
      showToast(`Audio file removed, but database deletion failed: ${dbErr.message}`);
      return;
    }
    if (playingSoundId === sound.id && soundAudioPlayerRef.current) {
      soundAudioPlayerRef.current.pause();
      setPlayingSoundId(null);
    }
    if (selectedSoundId === sound.id) {
      setSelectedSoundId(null);
      setSelectedSoundAudioUrl('');
    }
    if (activeSoundDetail?.id === sound.id) {
      setActiveSoundDetail(null);
    }
    showToast('Sound deleted cleanly from storage and database.');
    await loadAllData(userId);
  }
  async function handleSubmitSoundReport(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId || !reportingSound) {
      setShowAuthModal(true);
      return;
    }
    const reason = soundReportReason.trim();
    if (!reason) return;
    setSubmittingSoundReport(true);
    try {
      const { error } = await supabase.from('sound_reports').insert({
        sound_id: reportingSound.id,
        reporter_id: userId,
        reason,
      });
      if (error) throw error;
      setReportingSound(null);
      setSoundReportReason('');
      showToast('Sound report submitted for moderation review.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to submit sound report.');
    } finally {
      setSubmittingSoundReport(false);
    }
  }
  function handleSelectSoundUploadFile(file: File | null) {
    setSoundUploadError('');
    if (!file) return;
    if (file.type.startsWith('video/')) {
      setSoundUploadError(
        'Video files are not accepted as sound uploads. Please select an audio file (MP3, WAV, M4A, AAC, OGG, or WebM).'
      );
      return;
    }
    const normalizedMime = normalizeAudioMimeType(file.type, file.name);
    if (!APPROVED_AUDIO_MIMES.has(normalizedMime)) {
      setSoundUploadError(
        `Unsupported audio format (${file.type || file.name}). Approved formats: MP3, WAV, OGG, WebM, MP4/M4A, AAC.`
      );
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setSoundUploadError('Audio file exceeds the 25 MB maximum size limit.');
      return;
    }
    if (soundUploadPreviewUrl) URL.revokeObjectURL(soundUploadPreviewUrl);
    const objUrl = URL.createObjectURL(file);
    setSoundUploadFile(file);
    setSoundUploadPreviewUrl(objUrl);
    if (!soundUploadTitle) {
      setSoundUploadTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
    const tempAudio = new Audio(objUrl);
    tempAudio.onloadedmetadata = () => {
      if (Number.isFinite(tempAudio.duration)) {
        setSoundUploadDuration(Math.round(tempAudio.duration));
      }
    };
  }
  async function handleUploadOriginalSound(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    setSoundUploadError('');
    if (!soundUploadFile) {
      setSoundUploadError('Select an approved audio file first.');
      return;
    }
    const title = soundUploadTitle.trim();
    if (!title) {
      setSoundUploadError('Enter a title for your sound.');
      return;
    }
    if (!soundRightsConfirmed) {
      setSoundUploadError(
        'Please confirm that you own or have rights to upload this original audio.'
      );
      return;
    }
    const normalizedMime = normalizeAudioMimeType(soundUploadFile.type, soundUploadFile.name);
    if (!APPROVED_AUDIO_MIMES.has(normalizedMime)) {
      setSoundUploadError('Audio format is not supported by BlipNuvia storage.');
      return;
    }
    setUploadingSound(true);
    try {
      const ext = soundUploadFile.name.split('.').pop()?.toLowerCase() || 'mp3';
      const storagePath = `${userId}/sounds/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from('blipnuvia-sounds-private')
        .upload(storagePath, soundUploadFile, {
          contentType: normalizedMime,
          cacheControl: '3600',
          upsert: false,
        });
      if (uploadErr) {
        throw new Error(`Private audio upload failed: ${uploadErr.message}`);
      }
      const { error: dbErr } = await supabase.from('sounds').insert({
        creator_id: userId,
        title,
        artist_name:
          soundUploadArtist.trim() ||
          currentUserProfile?.full_name ||
          currentUserProfile?.handle ||
          'BlipNuvia Creator',
        category: soundUploadCategory,
        sound_type: 'original',
        storage_path: storagePath,
        mime_type: normalizedMime,
        duration_seconds: soundUploadDuration || null,
        is_public: soundIsPublic,
        allow_reuse: soundAllowReuse,
        rights_confirmed: true,
      });
      if (dbErr) {
        await supabase.storage.from('blipnuvia-sounds-private').remove([storagePath]);
        throw new Error(`Could not save sound metadata: ${dbErr.message}`);
      }
      if (soundUploadPreviewUrl) URL.revokeObjectURL(soundUploadPreviewUrl);
      setSoundUploadFile(null);
      setSoundUploadTitle('');
      setSoundUploadArtist('');
      setSoundUploadDuration(0);
      setSoundUploadPreviewUrl('');
      setSoundRightsConfirmed(false);
      setShowSoundUploadModal(false);
      setSoundTab('Your Audio');
      showToast('Original sound uploaded to BlipNuvia Sounds!');
      await loadAllData(userId);
    } catch (err: unknown) {
      setSoundUploadError(err instanceof Error ? err.message : 'Sound upload failed.');
    } finally {
      setUploadingSound(false);
    }
  }
  // VOICE CLIP RECORDER (MEDIA RECORDER WITH CODEC NORMALISATION)
  async function handleStartVoiceClipRecording() {
    setVoiceClipError('');
    const supported = getSupportedRecorderAudioMime();
    if (!supported) {
      setVoiceClipError(
        'Your browser does not support recording into any approved BlipNuvia audio format.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: supported.fullMime });
      voiceClipChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) voiceClipChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(voiceClipChunksRef.current, { type: supported.baseMime });
        if (blob.size === 0) {
          setVoiceClipError('No audio was captured. Please try recording again.');
          setVoiceClipState('idle');
        } else {
          setVoiceClipBlob(blob);
          setVoiceClipUrl(URL.createObjectURL(blob));
          setVoiceClipState('recorded');
        }
        stream.getTracks().forEach((t) => t.stop());
      };
      voiceClipRecorderRef.current = recorder;
      setVoiceClipMime(supported);
      recorder.start(250);
      setVoiceClipSeconds(0);
      setVoiceClipState('recording');
      voiceClipTimerRef.current = setInterval(() => {
        setVoiceClipSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setVoiceClipError(
        'Microphone access was denied or no microphone is available on this device.'
      );
    }
  }
  function handlePauseResumeVoiceClip() {
    const rec = voiceClipRecorderRef.current;
    if (!rec) return;
    try {
      if (voiceClipState === 'recording' && rec.state === 'recording') {
        rec.pause();
        setVoiceClipState('paused');
        if (voiceClipTimerRef.current) {
          clearInterval(voiceClipTimerRef.current);
          voiceClipTimerRef.current = null;
        }
      } else if (voiceClipState === 'paused' && rec.state === 'paused') {
        rec.resume();
        setVoiceClipState('recording');
        voiceClipTimerRef.current = setInterval(() => {
          setVoiceClipSeconds((s) => s + 1);
        }, 1000);
      }
    } catch {
      setVoiceClipError('Pause/resume is not supported on this device browser.');
    }
  }
  function handleStopVoiceClipRecording() {
    const rec = voiceClipRecorderRef.current;
    if (rec && (rec.state === 'recording' || rec.state === 'paused')) {
      rec.stop();
    }
    if (voiceClipTimerRef.current) {
      clearInterval(voiceClipTimerRef.current);
      voiceClipTimerRef.current = null;
    }
  }
  function handleResetVoiceClipRecorder() {
    handleStopVoiceClipRecording();
    if (voiceClipUrl) URL.revokeObjectURL(voiceClipUrl);
    setVoiceClipBlob(null);
    setVoiceClipUrl('');
    setVoiceClipSeconds(0);
    setVoiceClipState('idle');
    setVoiceClipError('');
  }
  async function handleSaveVoiceClipToSounds(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    setVoiceClipError('');
    if (!voiceClipBlob || !voiceClipMime) {
      setVoiceClipError('Record a voice clip before saving.');
      return;
    }
    const title = voiceClipTitle.trim();
    if (!title) {
      setVoiceClipError('Give your voice clip a title.');
      return;
    }
    if (!voiceClipRightsConfirmed) {
      setVoiceClipError('Confirm rights to save this voice recording.');
      return;
    }
    if (!APPROVED_AUDIO_MIMES.has(voiceClipMime.baseMime)) {
      setVoiceClipError('Recorded audio format is not approved for storage.');
      return;
    }
    setSavingVoiceClip(true);
    try {
      const storagePath = `${userId}/sounds/${Date.now()}-voice.${voiceClipMime.ext}`;
      const { error: uploadErr } = await supabase.storage
        .from('blipnuvia-sounds-private')
        .upload(storagePath, voiceClipBlob, {
          contentType: voiceClipMime.baseMime,
          cacheControl: '3600',
          upsert: false,
        });
      if (uploadErr) {
        throw new Error(`Voice upload failed: ${uploadErr.message}`);
      }
      const { error: dbErr } = await supabase.from('sounds').insert({
        creator_id: userId,
        title,
        artist_name:
          currentUserProfile?.full_name ||
          currentUserProfile?.handle ||
          'BlipNuvia Creator',
        category: 'Voiceover & Spoken',
        sound_type: 'voice',
        storage_path: storagePath,
        mime_type: voiceClipMime.baseMime,
        duration_seconds: voiceClipSeconds || 1,
        is_public: true,
        allow_reuse: voiceClipAllowReuse,
        rights_confirmed: true,
      });
      if (dbErr) {
        await supabase.storage.from('blipnuvia-sounds-private').remove([storagePath]);
        throw new Error(`Database save failed: ${dbErr.message}`);
      }
      handleResetVoiceClipRecorder();
      setVoiceClipTitle('');
      setShowVoiceSoundModal(false);
      setSoundTab('Your Audio');
      showToast('Voice clip saved to Your Audio!');
      await loadAllData(userId);
    } catch (err: unknown) {
      setVoiceClipError(err instanceof Error ? err.message : 'Failed to save voice clip.');
    } finally {
      setSavingVoiceClip(false);
    }
  }
  // SELECT SOUND FOR VIDEO EDITOR OR COMPOSER
  async function handleSelectSoundForVideo(sound: SoundItem) {
    const check = canUseSoundInCreation(sound);
    if (!check.allowed) {
      showToast(check.reason || 'This sound cannot be used.');
      return;
    }
    try {
      const signedUrl = await getSignedSoundPlaybackUrl(sound);
      pushEditorUndoSnapshot();
      setSelectedSoundId(sound.id);
      setSelectedSoundAudioUrl(signedUrl);
      setComposerSoundId(sound.id);
      recordRecentSound(sound.id);
      setShowEditorSoundSheet(false);
      if (screen === 'sounds') {
        setScreen('editor');
      }
      showToast(`Added "${sound.title}" to video studio.`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Could not attach sound.');
    }
  }
  async function loadAllData(activeUid?: string | null) {
    if (!supabase) {
      setDbError('Supabase environment variables are not configured.');
      setLoadingData(false);
      return;
    }
    setLoadingData(true);
    setDbError('');
    try {
      const [
        profilesRes,
        postsRes,
        likesRes,
        commentsRes,
        followsRes,
        savedRes,
        storiesRes,
        communitiesRes,
        membersRes,
        soundsRes,
        soundFavsRes,
        soundUsageRes,
      ] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('posts').select('*').order('created_at', { ascending: false }),
        supabase.from('post_likes').select('*'),
        supabase.from('comments').select('*').order('created_at', { ascending: true }),
        supabase.from('follows').select('*'),
        supabase.from('saved_posts').select('*'),
        supabase.from('stories').select('*').order('created_at', { ascending: false }),
        supabase.from('communities').select('*').order('created_at', { ascending: false }),
        supabase.from('community_members').select('*'),
        supabase.from('sounds').select('*').order('created_at', { ascending: false }),
        supabase.from('sound_favorites').select('*'),
        supabase.from('sound_usage_counts').select('*'),
      ]);
      if (postsRes.error) {
        setDbError(postsRes.error.message);
      }
      if (profilesRes.data) setProfiles(profilesRes.data);
      if (postsRes.data) setPosts(postsRes.data);
      if (likesRes.data) setLikes(likesRes.data);
      if (commentsRes.data) setComments(commentsRes.data);
      if (followsRes.data) setFollows(followsRes.data);
      if (savedRes.data) setSavedPosts(savedRes.data);
      if (storiesRes.data) {
        const now = Date.now();
        const allStories = storiesRes.data as StoryItem[];
        const validStories = allStories.filter((story) => isStoryWithin24Hours(story, now));
        const expiredIds = allStories.filter((story) => !isStoryWithin24Hours(story, now)).map((story) => story.id);
        setStories(validStories);
        if (expiredIds.length) await supabase.from('stories').delete().in('id', expiredIds);
      }
      if (communitiesRes.data) setCommunities(communitiesRes.data);
      if (membersRes.data) setCommunityMembers(membersRes.data);
      if (soundsRes.data) setSounds(soundsRes.data);
      if (soundFavsRes.data) setSoundFavorites(soundFavsRes.data);
      if (soundUsageRes.data) {
        const countsMap: Record<string, number> = {};
        (soundUsageRes.data as SoundUsageCount[]).forEach((row) => {
          countsMap[row.sound_id] = Number(row.usage_count) || 0;
        });
        setSoundUsageCounts(countsMap);
      }
      const uid = activeUid !== undefined ? activeUid : userId;
      if (uid) {
        const msgRes = await supabase
          .from('messages')
          .select('*')
          .order('created_at', { ascending: true });
        if (msgRes.data) setMessages(msgRes.data);
      } else {
        setMessages([]);
      }
    } catch (err: unknown) {
      setDbError(err instanceof Error ? err.message : 'Failed to load BlipNuvia data.');
    } finally {
      setLoadingData(false);
    }
  }
  useEffect(() => {
    if (!supabase) {
      setLoadingData(false);
      return;
    }
    let mounted = true;
    let channelGeneration = 0;
    const teardownRealtimeChannel = async () => {
      channelGeneration += 1;
      const channel = activeRealtimeChannelRef.current;
      activeRealtimeChannelRef.current = null;
      subscribedRealtimeUserRef.current = null;
      if (channel) await supabase.removeChannel(channel);
    };
    const attachRealtimeChannel = async (activeUserId: string) => {
      if (!mounted) return;
      if (
        subscribedRealtimeUserRef.current === activeUserId &&
        activeRealtimeChannelRef.current
      ) return;
      const generation = ++channelGeneration;
      const oldChannel = activeRealtimeChannelRef.current;
      activeRealtimeChannelRef.current = null;
      subscribedRealtimeUserRef.current = null;
      if (oldChannel) await supabase.removeChannel(oldChannel);
      if (!mounted || generation !== channelGeneration) return;
      const channel = supabase
        .channel(`blipnuvia-live-${activeUserId}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages' },
          (payload) => {
            const incoming = payload.new as MessageItem;
            if (incoming?.id !== undefined) {
              setMessages((previous) => upsertById(previous, incoming));
            }
          }
        )
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'community_messages' },
          (payload) => {
            // Community messages are currently loaded by their community views.
            // Keep this event observable without assuming a client-side table shape.
            console.info('New BLIPNUVIA community message:', payload.new);
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${activeUserId}`,
          },
          (payload) => {
            const row = payload.new as Record<string, unknown>;
            const item: NotificationItem = {
              id: String(row.id ?? `live-${Date.now()}`),
              type: (typeof row.type === 'string' ? row.type : 'system') as NotificationItem['type'],
              text: [row.title, row.body].filter((value) => typeof value === 'string' && value).join(' — ') || 'You have a new notification.',
              created_at: typeof row.created_at === 'string' ? row.created_at : new Date().toISOString(),
              actor_id: typeof row.actor_id === 'string' ? row.actor_id : undefined,
              post_id: typeof row.post_id === 'number' ? row.post_id : undefined,
              community_id: typeof row.community_id === 'number' ? row.community_id : undefined,
            };
            setLiveNotifications((previous) => upsertById(previous, item));
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'connection_requests',
            filter: `recipient_id=eq.${activeUserId}`,
          },
          (payload) => {
            if (payload.eventType === 'DELETE') {
              const removedId = (payload.old as { id?: string | number }).id;
              if (removedId !== undefined) {
                setConnectionRequests((previous) => previous.filter((item) => item.id !== String(removedId)));
              }
              return;
            }
            const row = payload.new as Record<string, unknown> & { id?: string | number };
            if (row?.id !== undefined && row?.id !== null) {
              setConnectionRequests((previous) =>
                upsertById(previous, { ...row, id: String(row.id) })
              );
            }
          }
        )
        .subscribe((status) => {
          if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            console.error('BLIPNUVIA realtime subscription status:', status);
          }
        });
      if (!mounted || generation !== channelGeneration) {
        await supabase.removeChannel(channel);
        return;
      }
      activeRealtimeChannelRef.current = channel;
      subscribedRealtimeUserRef.current = activeUserId;
    };
    const applySession = async (session: { user?: { id: string; email?: string } } | null) => {
      if (!mounted) return;
      const sessionUser = session?.user ?? null;
      const activeUserId = sessionUser?.id ?? null;
      setUserId(activeUserId);
      setUserEmail(sessionUser?.email ?? null);
      if (activeUserId) {
        // Fetch the latest account record so a choice made on another device is applied.
        void supabase.auth.getUser().then(({ data }) => {
          if (mounted && data.user) {
            applyAppearance(data.user.user_metadata?.appearance === 'dark' ? 'dark' : 'light');
          }
        });
        await attachRealtimeChannel(activeUserId);
        if (!mounted) return;
        loadAllData(activeUserId);
      } else {
        await teardownRealtimeChannel();
        if (!mounted) return;
        setLiveNotifications([]);
        setConnectionRequests([]);
        setMessages([]);
        loadAllData(null);
      }
    };
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      if (sessionUser) {
        setScreen('home');
        setHomeTab('For You');
      }
      void applySession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      // Saving the appearance must not reload the app or reconnect realtime.
      if (event === 'USER_UPDATED') {
        setUserEmail(session?.user?.email ?? null);
        return;
      }
      if (event === 'SIGNED_IN' && session?.user) {
        setScreen('home');
        setHomeTab('For You');
      }
      // Defer work outside the synchronous auth callback to avoid blocking Supabase auth.
      Promise.resolve().then(() => applySession(session));
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
      void teardownRealtimeChannel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (currentUserProfile) {
      setEditFullName(currentUserProfile.full_name || '');
      setEditHandle(currentUserProfile.handle || '');
      setEditBio(currentUserProfile.bio || '');
      setEditProfileType((currentUserProfile.profile_type as ProfileType) || 'Personal');
      setEditAbout(currentUserProfile.about || '');
      setEditWebsite(currentUserProfile.website || '');
      setEditLocation(currentUserProfile.location || '');
      setProfileBannerMode(currentUserProfile.banner_type === 'live' ? 'live' : 'static');
      setProfileBannerVideo(null);
      setProfileBannerVideoPreview(currentUserProfile.banner_type === 'live' ? currentUserProfile.live_banner_url || '' : '');
    }
  }, [currentUserProfile]);
  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setAuthError('');
    setAuthNotice('');
    setAuthLoading(true);
    try {
      if (authMode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(authEmail.trim(), {
          redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
        });
        if (error) throw error;
        setAuthNotice('Password reset link sent to your email address.');
      } else if (authMode === 'signup') {
        if (!authBirthDate) throw new Error('Date of birth is required.');
        const calculatedAge = calculateAgeFromBirthDate(authBirthDate);
        if (calculatedAge < 0) throw new Error('Enter a valid date of birth.');
        if (calculatedAge < 13) throw new Error('You must be at least 13 years old to create an account.');
        const ageTier = calculatedAge < 18 ? 'teen' : 'adult';
        const cleanHandle = authHandle
          .trim()
          .replace(/^@/, '')
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, '');
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            data: {
              birth_date: authBirthDate,
              age_tier: ageTier,
              is_adult: ageTier === 'adult',
            },
          },
        });
        if (error) throw error;
        if (data.user) {
          const { error: profileError } = await supabase.from('profiles').upsert({
            id: data.user.id,
            birth_date: authBirthDate,
            age_tier: ageTier,
            is_adult: ageTier === 'adult',
            full_name: authFullName.trim() || authEmail.split('@')[0],
            handle: cleanHandle || `user_${data.user.id.slice(0, 6)}`,
            bio: '',
            profile_type: authProfileType,
          });
          if (profileError) throw profileError;
          if (ageTier === 'teen') {
            showToast('Teen experience enabled. Please involve a parent or guardian where required by law.');
          }
        }
        setShowAuthModal(false);
        setScreen('home');
        setHomeTab('For You');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (error) throw error;
        setShowAuthModal(false);
        setScreen('home');
        setHomeTab('For You');
      }
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  }
  async function handleSignOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setShowProfileDrawer(false);
    setScreen('home');
    setHomeTab('For You');
  }
  function handleSelectComposerFiles(filesList: FileList | null) {
    if (!filesList || filesList.length === 0) return;
    const filesArray = Array.from(filesList);
    if (filesArray[0].type.startsWith('video/') && composerMode === 'post') {
      const vidFile = filesArray[0];
      const url = URL.createObjectURL(vidFile);
      setEditorVideoFile(vidFile);
      setEditorVideoPreview(url);
      setEditorStage('edit');
      setShowComposer(false);
      setScreen('editor');
      return;
    }
    setSelectedFiles((prev) => [...prev, ...filesArray]);
    const newPreviews = filesArray.map((f) => URL.createObjectURL(f));
    setPreviewUrls((prev) => [...prev, ...newPreviews]);
    if (filesArray[0].type.startsWith('video/')) {
      setPostType('video');
    } else if (filesArray[0].type.startsWith('image/')) {
      setPostType('photo');
    }
  }
  function handleRemoveComposerFile(index: number) {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target);
      return prev.filter((_, i) => i !== index);
    });
  }
  function handleSaveDraft() {
    const newDraft: PostDraft = {
      id: `draft_${Date.now()}`,
      title: postTitle,
      body: postBody,
      tag: postTag,
      type: postType,
      visibility: postVisibility,
      community_id: postCommunityId,
      location_tag: postLocationTag,
      sound_id: composerSoundId,
      savedAt: new Date().toISOString(),
    };
    saveDraftsToStorage([newDraft, ...drafts]);
    setUploadStatus('Draft saved locally.');
    setTimeout(() => setUploadStatus(''), 2500);
  }
  function handleLoadDraft(draft: PostDraft) {
    setPostTitle(draft.title);
    setPostBody(draft.body);
    setPostTag(draft.tag);
    setPostType(draft.type);
    setPostVisibility(draft.visibility);
    setPostCommunityId(draft.community_id);
    setPostLocationTag(draft.location_tag || '');
    setComposerSoundId(draft.sound_id || null);
    saveDraftsToStorage(drafts.filter((d) => d.id !== draft.id));
  }
  async function handleCreateContent(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    setSubmittingPost(true);
    setUploadStatus('');
    try {
      const uploadedUrls: string[] = [];
      if (selectedFiles.length > 0) {
        setUploadStatus(`Uploading ${selectedFiles.length} file(s) to storage...`);
        for (const file of selectedFiles) {
          const url = await uploadFileToSupabaseStorage(
            file,
            composerMode === 'story' ? 'stories' : 'posts'
          );
          uploadedUrls.push(url);
        }
      }
      const uploadedMediaUrl = uploadedUrls[0] || postMediaUrl.trim() || null;
      const primaryMediaUrl = selectedGifUrl || uploadedMediaUrl || null;
      if (composerMode === 'story') {
        const caption = postBody.trim() || postTitle.trim();
        if (!caption && !primaryMediaUrl) {
          throw new Error('Add a caption or select a photo/video for your story.');
        }
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
        const isVideo =
          selectedFiles[0]?.type.startsWith('video/') ||
          (primaryMediaUrl && /\.(mp4|webm|mov)(\?|$)/i.test(primaryMediaUrl));
        const { error } = await supabase.from('stories').insert({
          author_id: userId,
          caption: caption || 'Story update',
          media_url: primaryMediaUrl,
          media_type: isVideo ? 'video' : 'photo',
          visibility: postVisibility === 'private' ? 'followers' : postVisibility,
          expires_at: expiresAt,
        });
        if (error) throw error;
      } else {
        const text = postBody.trim();
        if (!text && !postTitle.trim() && !primaryMediaUrl) {
          throw new Error('Write something or attach media before publishing.');
        }
        if (composerSoundId && soundMap[composerSoundId]) {
          const check = canUseSoundInCreation(soundMap[composerSoundId]);
          if (!check.allowed) {
            throw new Error(check.reason || 'Selected sound cannot be used.');
          }
        }
        const extractedHashtags = text.match(/#[a-zA-Z0-9_]+/g);
        const resolvedTag =
          extractedHashtags && extractedHashtags.length > 0
            ? extractedHashtags[0].replace(/^#/, '')
            : postTag.trim() || 'Community';
        const commId = postCommunityId ? Number(postCommunityId) : null;
        const resolvedType = primaryMediaUrl ? postType : 'text';
        const { error } = await supabase.from('posts').insert({
          user_id: userId,
          author_id: userId,
          tag: resolvedTag,
          title: postTitle.trim() || null,
          body: text,
          content: text,
          type: resolvedType,
          media_url: primaryMediaUrl,
          media_urls: selectedGifUrl ? [selectedGifUrl, ...uploadedUrls] : uploadedUrls.length > 0 ? uploadedUrls : primaryMediaUrl ? [primaryMediaUrl] : null,
          sound_id: composerSoundId || null,
          visibility: postVisibility,
          community_id: commId,
        });
        if (error) throw error;
      }
      previewUrls.forEach((u) => URL.revokeObjectURL(u));
      setSelectedFiles([]);
      setPreviewUrls([]);
      setPostTitle('');
      setPostBody('');
      setPostMediaUrl('');
      setSelectedGifUrl(null);
      setSelectedGifType(null);
      setShowGifPicker(false);
      setPostLocationTag('');
      setPostCommunityId('');
      setComposerSoundId(null);
      setUploadStatus('');
      setShowComposer(false);
      await loadAllData(userId);
    } catch (err: unknown) {
      setUploadStatus('');
      alert(err instanceof Error ? err.message : 'Could not publish.');
    } finally {
      setSubmittingPost(false);
    }
  }
  // VIDEO EDITOR STUDIO: CAMERA, UNDO/REDO, TRIM, OVERLAYS, VOICEOVER, EXPORT & PUBLISHING
  function getCurrentEditorSnapshot(): VideoEditorSnapshot {
    return {
      trimStart,
      trimEnd,
      filterId,
      effectId,
      textOverlays: JSON.parse(JSON.stringify(textOverlays)),
      stickers: JSON.parse(JSON.stringify(stickers)),
      originalVolume,
      soundVolume,
      voiceoverVolume,
      soundStartOffset,
      selectedSoundId,
    };
  }
  function pushEditorUndoSnapshot() {
    const snap = getCurrentEditorSnapshot();
    setEditorUndoStack((prev) => [...prev.slice(-19), snap]);
    setEditorRedoStack([]);
  }
  function applyEditorSnapshot(snap: VideoEditorSnapshot) {
    setTrimStart(snap.trimStart);
    setTrimEnd(snap.trimEnd);
    setFilterId(snap.filterId);
    setEffectId(snap.effectId);
    setTextOverlays(snap.textOverlays);
    setStickers(snap.stickers);
    setOriginalVolume(snap.originalVolume);
    setSoundVolume(snap.soundVolume);
    setVoiceoverVolume(snap.voiceoverVolume);
    setSoundStartOffset(snap.soundStartOffset);
    setSelectedSoundId(snap.selectedSoundId);
  }
  function handleEditorUndo() {
    if (editorUndoStack.length === 0) return;
    const previous = editorUndoStack[editorUndoStack.length - 1];
    setEditorRedoStack((prev) => [...prev, getCurrentEditorSnapshot()]);
    setEditorUndoStack((prev) => prev.slice(0, -1));
    applyEditorSnapshot(previous);
  }
  function handleEditorRedo() {
    if (editorRedoStack.length === 0) return;
    const next = editorRedoStack[editorRedoStack.length - 1];
    setEditorUndoStack((prev) => [...prev, getCurrentEditorSnapshot()]);
    setEditorRedoStack((prev) => prev.slice(0, -1));
    applyEditorSnapshot(next);
  }
  function handleEditorReset() {
    pushEditorUndoSnapshot();
    setTrimStart(0);
    setTrimEnd(editorVideoDuration);
    setFilterId('none');
    setEffectId('none');
    setTextOverlays([]);
    setStickers([]);
    setOriginalVolume(1);
    setSoundVolume(0.85);
    setVoiceoverVolume(1);
    setSoundStartOffset(0);
    setSelectedSoundId(null);
    setSelectedSoundAudioUrl('');
    if (editorVOUrl) URL.revokeObjectURL(editorVOUrl);
    setEditorVOBlob(null);
    setEditorVOUrl('');
    showToast('Video edits reset.');
  }
  async function openCameraStream(facing: 'user' | 'environment') {
    setCameraError('');
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not supported in this browser.');
      return;
    }
    try {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facing } },
        audio: true,
      });
      cameraStreamRef.current = stream;
      setIsCameraOpen(true);
      setCameraFacingMode(facing);
      setTimeout(() => {
        if (liveCameraVideoRef.current) {
          liveCameraVideoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError(
        'Camera or microphone permission denied, or no camera was detected on this device.'
      );
      setIsCameraOpen(false);
    }
  }
  function closeCameraStream() {
    if (videoRecordTimerRef.current) {
      clearInterval(videoRecordTimerRef.current);
      videoRecordTimerRef.current = null;
    }
    if (videoMediaRecorderRef.current && videoMediaRecorderRef.current.state !== 'inactive') {
      videoMediaRecorderRef.current.stop();
    }
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
    }
    setIsRecordingVideo(false);
    setIsCameraOpen(false);
  }
  function handleStartVideoRecording() {
    const stream = cameraStreamRef.current;
    if (!stream) return;
    setCameraError('');
    const mimeCandidates = ['video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4'];
    const supportedMime =
      mimeCandidates.find((m) => {
        try {
          return typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m);
        } catch {
          return false;
        }
      }) || '';
    try {
      const recorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);
      videoRecordedChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) videoRecordedChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blobType = recorder.mimeType || 'video/webm';
        const ext = blobType.includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(videoRecordedChunksRef.current, { type: blobType });
        const file = new File([blob], `blipnuvia-clip-${Date.now()}.${ext}`, {
          type: blobType,
        });
        if (editorVideoPreview) URL.revokeObjectURL(editorVideoPreview);
        const url = URL.createObjectURL(blob);
        setEditorVideoFile(file);
        setEditorVideoPreview(url);
        closeCameraStream();
      };
      videoMediaRecorderRef.current = recorder;
      recorder.start(250);
      setVideoRecordSeconds(0);
      setIsRecordingVideo(true);
      videoRecordTimerRef.current = setInterval(() => {
        setVideoRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setCameraError('Could not start video recording in this browser.');
    }
  }
  function handleStopVideoRecording() {
    if (videoRecordTimerRef.current) {
      clearInterval(videoRecordTimerRef.current);
      videoRecordTimerRef.current = null;
    }
    if (videoMediaRecorderRef.current && videoMediaRecorderRef.current.state !== 'inactive') {
      videoMediaRecorderRef.current.stop();
    }
    setIsRecordingVideo(false);
  }
  // Editor Voice-Over Recording
  async function handleStartEditorVoiceover() {
    setEditorVOError('');
    const supported = getSupportedRecorderAudioMime();
    if (!supported) {
      setEditorVOError('Browser does not support approved audio recording formats.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream, { mimeType: supported.fullMime });
      editorVOChunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) editorVOChunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        const blob = new Blob(editorVOChunksRef.current, { type: supported.baseMime });
        if (editorVOUrl) URL.revokeObjectURL(editorVOUrl);
        setEditorVOBlob(blob);
        setEditorVOUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      editorVORecorderRef.current = rec;
      rec.start(250);
      setEditorVOSeconds(0);
      setIsRecordingEditorVO(true);
      editorVOTimerRef.current = setInterval(() => {
        setEditorVOSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setEditorVOError('Microphone permission denied or unavailable.');
    }
  }
  function handleStopEditorVoiceover() {
    if (editorVOTimerRef.current) {
      clearInterval(editorVOTimerRef.current);
      editorVOTimerRef.current = null;
    }
    if (editorVORecorderRef.current && editorVORecorderRef.current.state !== 'inactive') {
      editorVORecorderRef.current.stop();
    }
    setIsRecordingEditorVO(false);
  }
  // Synchronized Preview Playback (Video Trim + Added Sound + Voice-over)
  function toggleEditorPreviewPlayback() {
    const vid = editorPreviewVideoRef.current;
    if (!vid) return;
    if (!vid.paused) {
      vid.pause();
      editorPreviewSoundAudioRef.current?.pause();
      editorPreviewVOAudioRef.current?.pause();
      setEditorIsPlaying(false);
      return;
    }
    if (vid.currentTime < trimStart || vid.currentTime >= (trimEnd || vid.duration)) {
      vid.currentTime = trimStart;
    }
    vid.volume = originalVolume;
    vid.play().catch(() => {});
    setEditorIsPlaying(true);
    if (selectedSoundAudioUrl && editorPreviewSoundAudioRef.current) {
      const snd = editorPreviewSoundAudioRef.current;
      snd.volume = soundVolume;
      snd.currentTime = Math.max(0, soundStartOffset + (vid.currentTime - trimStart));
      snd.play().catch(() => {});
    }
    if (editorVOUrl && editorPreviewVOAudioRef.current) {
      const vo = editorPreviewVOAudioRef.current;
      vo.volume = voiceoverVolume;
      vo.currentTime = Math.max(0, vid.currentTime - trimStart);
      vo.play().catch(() => {});
    }
  }
  function captureCoverThumbnailAtTime(timeSec: number) {
    const vid = editorPreviewVideoRef.current;
    if (!vid || !vid.videoWidth || !vid.videoHeight) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = vid.videoWidth;
      canvas.height = vid.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.filter = VIDEO_FILTERS.find((f) => f.id === filterId)?.cssFilter || 'none';
      ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
      setEditorCoverDataUrl(canvas.toDataURL('image/jpeg', 0.85));
      setEditorCoverFrameTime(timeSec);
    } catch {
      // Ignore cross-origin canvas restriction if any
    }
  }
  function handleSaveVideoProjectDraft() {
    const draft: VideoProjectDraft = {
      id: `vproj_${Date.now()}`,
      caption: editorCaption,
      tag: editorTag,
      visibility: editorVisibility,
      selectedSoundId,
      trimStart,
      trimEnd,
      filterId,
      effectId,
      textOverlays,
      stickers,
      originalVolume,
      soundVolume,
      voiceoverVolume,
      soundStartOffset,
      savedAt: new Date().toISOString(),
    };
    saveVideoDraftsToStorage([draft, ...videoDrafts]);
    showToast('Video edit settings saved as draft.');
  }
  // Render Trimmed + Filtered + Text/Sticker Overlayed Video via Canvas + MediaRecorder when edits are applied
  async function renderEditedVideoIfNeeded(): Promise<File> {
    if (!editorVideoFile) {
      throw new Error('No video file selected.');
    }
    const hasVisualEdits =
      trimStart > 0.1 ||
      (editorVideoDuration > 0 && trimEnd < editorVideoDuration - 0.1) ||
      filterId !== 'none' ||
      effectId !== 'none' ||
      textOverlays.length > 0 ||
      stickers.length > 0 ||
      originalVolume < 0.99 ||
      Boolean(editorVOUrl);
    if (!hasVisualEdits || typeof MediaRecorder === 'undefined') {
      return editorVideoFile;
    }
    return new Promise<File>((resolve) => {
      const sourceVideo = document.createElement('video');
      sourceVideo.src = editorVideoPreview;
      sourceVideo.muted = originalVolume === 0;
      sourceVideo.volume = originalVolume;
      sourceVideo.playsInline = true;
      sourceVideo.onloadedmetadata = async () => {
        const width = Math.min(720, sourceVideo.videoWidth || 720);
        const height = Math.round(
          width * ((sourceVideo.videoHeight || 1280) / (sourceVideo.videoWidth || 720))
        );
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(editorVideoFile);
          return;
        }
        const canvasStream = canvas.captureStream(30);
        try {
          const audioCtx = new AudioContext();
          const dest = audioCtx.createMediaStreamDestination();
          const srcNode = audioCtx.createMediaElementSource(sourceVideo);
          const origGain = audioCtx.createGain();
          origGain.gain.value = originalVolume;
          srcNode.connect(origGain);
          origGain.connect(dest);
          let voEl: HTMLAudioElement | null = null;
          if (editorVOUrl) {
            voEl = new Audio(editorVOUrl);
            const voNode = audioCtx.createMediaElementSource(voEl);
            const voGain = audioCtx.createGain();
            voGain.gain.value = voiceoverVolume;
            voNode.connect(voGain);
            voGain.connect(dest);
          }
          dest.stream.getAudioTracks().forEach((t) => canvasStream.addTrack(t));
          if (voEl) {
            voEl.play().catch(() => {});
          }
        } catch {
          // Proceed with video track if WebAudio routing is restricted
        }
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
          ? 'video/webm;codecs=vp8,opus'
          : 'video/webm';
        const recorder = new MediaRecorder(canvasStream, { mimeType: mime });
        const chunks: Blob[] = [];
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        };
        recorder.onstop = () => {
          const renderedBlob = new Blob(chunks, { type: 'video/webm' });
          if (renderedBlob.size > 1000) {
            resolve(
              new File([renderedBlob], `blipnuvia-edited-${Date.now()}.webm`, {
                type: 'video/webm',
              })
            );
          } else {
            resolve(editorVideoFile);
          }
        };
        const activeFilterCss =
          VIDEO_FILTERS.find((f) => f.id === filterId)?.cssFilter || 'none';
        const endMark = trimEnd > trimStart ? trimEnd : sourceVideo.duration;
        sourceVideo.currentTime = trimStart;
        let animId = 0;
        const drawFrame = () => {
          if (sourceVideo.paused || sourceVideo.ended || sourceVideo.currentTime >= endMark) {
            cancelAnimationFrame(animId);
            if (recorder.state !== 'inactive') recorder.stop();
            sourceVideo.pause();
            return;
          }
          ctx.save();
          ctx.filter = activeFilterCss;
          if (effectId === 'mirror') {
            ctx.translate(width, 0);
            ctx.scale(-1, 1);
          }
          ctx.drawImage(sourceVideo, 0, 0, width, height);
          ctx.restore();
          if (effectId === 'vignette') {
            const grad = ctx.createRadialGradient(
              width / 2,
              height / 2,
              width * 0.25,
              width / 2,
              height / 2,
              width * 0.72
            );
            grad.addColorStop(0, 'rgba(0,0,0,0)');
            grad.addColorStop(1, 'rgba(0,0,0,0.62)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, width, height);
          } else if (effectId === 'neon_frame') {
            ctx.strokeStyle = '#3FBF8F';
            ctx.lineWidth = 10;
            ctx.strokeRect(5, 5, width - 10, height - 10);
          }
          const relTime = sourceVideo.currentTime;
          textOverlays.forEach((ov) => {
            if (relTime >= ov.startTime && relTime <= ov.endTime) {
              const fontMap: Record<string, string> = {
                sans: 'sans-serif',
                serif: 'Georgia, serif',
                mono: 'monospace',
                cursive: 'cursive',
              };
              const scaledFontSize = Math.max(14, Math.round(ov.fontSize * (width / 360)));
              ctx.font = `bold ${scaledFontSize}px ${fontMap[ov.fontFamily] || 'sans-serif'}`;
              ctx.textAlign = ov.align;
              const px = (ov.xPercent / 100) * width;
              const py = (ov.yPercent / 100) * height;
              const metrics = ctx.measureText(ov.text);
              if (ov.bgColor !== 'transparent') {
                ctx.fillStyle = ov.bgColor;
                const boxW = metrics.width + 20;
                const boxX =
                  ov.align === 'center'
                    ? px - boxW / 2
                    : ov.align === 'right'
                    ? px - boxW + 10
                    : px - 10;
                ctx.fillRect(boxX, py - scaledFontSize, boxW, scaledFontSize + 12);
              }
              ctx.fillStyle = ov.color;
              ctx.fillText(ov.text, px, py);
            }
          });
          stickers.forEach((st) => {
            const stSize = Math.round(34 * st.scale * (width / 360));
            ctx.font = `${stSize}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(st.emoji, (st.xPercent / 100) * width, (st.yPercent / 100) * height);
          });
          animId = requestAnimationFrame(drawFrame);
        };
        recorder.start(200);
        sourceVideo
          .play()
          .then(() => {
            animId = requestAnimationFrame(drawFrame);
          })
          .catch(() => {
            if (recorder.state !== 'inactive') recorder.stop();
            resolve(editorVideoFile);
          });
      };
      sourceVideo.onerror = () => resolve(editorVideoFile);
    });
  }
  async function handlePublishFromVideoStudio(destination: 'feed' | 'story') {
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    if (!editorVideoFile) {
      showToast('Select or record a video first.');
      return;
    }
    if (selectedSoundId && soundMap[selectedSoundId]) {
      const check = canUseSoundInCreation(soundMap[selectedSoundId]);
      if (!check.allowed) {
        showToast(check.reason || 'Selected sound is not permitted.');
        return;
      }
    }
    setPublishingEditedVideo(true);
    setEditorPublishStatus('Rendering edits & uploading video...');
    try {
      const fileToUpload = await renderEditedVideoIfNeeded();
      const uploadedVideoUrl = await uploadFileToSupabaseStorage(
        fileToUpload,
        destination === 'story' ? 'stories' : 'posts'
      );
      const combinedCaption = [editorCaption.trim(), editorHashtags.trim()]
        .filter(Boolean)
        .join(' ')
        .trim();
      if (destination === 'story') {
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
        const { error } = await supabase.from('stories').insert({
          author_id: userId,
          caption: combinedCaption || 'Video Story',
          media_url: uploadedVideoUrl,
          media_type: 'video',
          visibility: editorVisibility === 'private' ? 'followers' : editorVisibility,
          expires_at: expiresAt,
        });
        if (error) throw error;
        showToast('Video published to Story!');
      } else {
        const extractedHashtags = combinedCaption.match(/#[a-zA-Z0-9_]+/g);
        const resolvedTag =
          extractedHashtags && extractedHashtags.length > 0
            ? extractedHashtags[0].replace(/^#/, '')
            : editorTag.trim() || 'Creativity';
        const commId = editorCommunityId ? Number(editorCommunityId) : null;
        const { error } = await supabase.from('posts').insert({
          user_id: userId,
          author_id: userId,
          tag: resolvedTag,
          title: (combinedCaption || 'Video post').slice(0, 120),
          body: combinedCaption,
          content: combinedCaption,
          type: 'video',
          media_url: uploadedVideoUrl,
          media_urls: [uploadedVideoUrl],
          sound_id: selectedSoundId || null,
          visibility: editorVisibility,
          community_id: commId,
        });
        if (error) throw error;
        showToast('Video published to BlipNuvia feed!');
      }
      if (editorVideoPreview) URL.revokeObjectURL(editorVideoPreview);
      if (editorVOUrl) URL.revokeObjectURL(editorVOUrl);
      setEditorVideoFile(null);
      setEditorVideoPreview('');
      setEditorCaption('');
      setEditorHashtags('');
      setSelectedSoundId(null);
      setSelectedSoundAudioUrl('');
      setTextOverlays([]);
      setStickers([]);
      setFilterId('none');
      setEffectId('none');
      setEditorVOBlob(null);
      setEditorVOUrl('');
      setEditorStage('create');
      setEditorPublishStatus('');
      setScreen('home');
      setHomeTab('For You');
      await loadAllData(userId);
    } catch (err: unknown) {
      setEditorPublishStatus('');
      alert(`Failed to publish video: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setPublishingEditedVideo(false);
    }
  }
  async function handleDeletePost(postId: number) {
    if (!supabase || !userId) return;
    await supabase.from('posts').delete().eq('id', postId);
    setOpenMenuPostId(null);
    await loadAllData(userId);
  }
  async function handleToggleLike(postId: number) {
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    const existing = likes.find((l) => l.post_id === postId && l.user_id === userId);
    if (existing) {
      await supabase
        .from('post_likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', userId);
    } else {
      await supabase.from('post_likes').insert({ post_id: postId, user_id: userId });
    }
    await loadAllData(userId);
  }
  async function handleToggleSave(postId: number) {
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    const existing = savedPosts.find((s) => s.post_id === postId && s.user_id === userId);
    if (existing) {
      await supabase.from('saved_posts').delete().eq('id', existing.id);
    } else {
      await supabase.from('saved_posts').insert({ post_id: postId, user_id: userId });
    }
    setOpenMenuPostId(null);
    await loadAllData(userId);
  }
  function handleToggleRepost(postId: number) {
    if (!userId) {
      setShowAuthModal(true);
      return;
    }
    setRepostedIds((prev) => {
      const exists = prev.includes(postId);
      const next = exists ? prev.filter((id) => id !== postId) : [postId, ...prev];
      try {
        localStorage.setItem('discovery_reposts', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      showToast(exists ? 'Repost removed.' : 'Reposted to your profile.');
      return next;
    });
  }
  async function handleSharePost(post: Post) {
    const profileParam =
      userSettings.displayProfileOnShare && currentUserProfile?.handle
        ? `&ref=${encodeURIComponent(currentUserProfile.handle)}`
        : '';
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/?post=${post.id}${profileParam}`
        : '';
    const shareText = post.title || post.body || 'Check out this post on BLIPNUVIA';
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'BLIPNUVIA', text: shareText, url: shareUrl });
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Post link copied to clipboard.');
      }
    } catch {
      // User dismissed share sheet
    }
  }
  async function handleAddComment(postId: number, parentId?: number | null) {
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    const body = commentText.trim();
    if (!body) return;
    const payload: Record<string, unknown> = {
      post_id: postId,
      author_id: userId,
      body,
    };
    if (parentId) {
      payload.parent_id = parentId;
    }
    const { error } = await supabase.from('comments').insert(payload);
    if (error && parentId) {
      await supabase.from('comments').insert({
        post_id: postId,
        author_id: userId,
        body,
      });
    }
    setCommentText('');
    setReplyingToCommentId(null);
    await loadAllData(userId);
  }
  async function handleToggleFollow(targetUserId: string) {
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    if (targetUserId === userId) return;
    const existing = follows.find(
      (f) => f.follower_id === userId && f.following_id === targetUserId
    );
    if (existing) {
      await supabase.from('follows').delete().eq('id', existing.id);
    } else {
      await supabase.from('follows').insert({
        follower_id: userId,
        following_id: targetUserId,
      });
    }
    await loadAllData(userId);
  }
  useEffect(() => {
    if (!showQrScanner) {
      qrStreamRef.current?.getTracks().forEach((track) => track.stop());
      qrStreamRef.current = null;
      return;
    }
    let cancelled = false;
    let scanTimer: ReturnType<typeof setTimeout> | null = null;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setQrScanResult('Camera access is unavailable in this browser. Use HTTPS and a supported browser.');
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        qrStreamRef.current = stream;
        if (qrVideoRef.current) {
          qrVideoRef.current.srcObject = stream;
          await qrVideoRef.current.play().catch(() => undefined);
        }
        const BarcodeDetectorCtor = (window as Window & {
          BarcodeDetector?: new (options?: { formats: string[] }) => {
            detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
          };
        }).BarcodeDetector;
        if (!BarcodeDetectorCtor) {
          setQrScanResult('Live camera preview is ready. QR auto-detection is not supported by this browser; open this scanner in an updated Chrome browser.');
          return;
        }
        const detector = new BarcodeDetectorCtor({ formats: ['qr_code'] });
        const scan = async () => {
          if (cancelled || !qrVideoRef.current) return;
          try {
            if (qrVideoRef.current.readyState >= 2) {
              const codes = await detector.detect(qrVideoRef.current);
              if (codes[0]?.rawValue) {
                const value = codes[0].rawValue;
                setQrScanResult(value);
                const parsed = (() => { try { return new URL(value); } catch { return null; } })();
                if (parsed && parsed.origin === window.location.origin) {
                  const profileId = parsed.searchParams.get('profile');
                  if (profileId) {
                    setShowQrScanner(false);
                    setShowQrModal(false);
                    setViewingProfileId(profileId);
                    setScreen('public_profile');
                    return;
                  }
                }
              }
            }
          } catch {
            // Continue scanning; transient camera frames can fail detection.
          }
          scanTimer = setTimeout(scan, 350);
        };
        scanTimer = setTimeout(scan, 350);
      } catch (error) {
        setQrScanResult(error instanceof Error ? error.message : 'Camera permission was denied or the camera is unavailable.');
      }
    })();
    return () => {
      cancelled = true;
      if (scanTimer) clearTimeout(scanTimer);
      qrStreamRef.current?.getTracks().forEach((track) => track.stop());
      qrStreamRef.current = null;
    };
  }, [showQrScanner]);
  useEffect(() => {
    if (!userId || !supabase) {
      setSavedLocalContacts([]);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('user_contacts')
        .select('id, contact_name, contact_phone, contact_email, matched_user_id')
        .eq('owner_id', userId)
        .order('created_at', { ascending: false });
      if (cancelled) return;
      if (error) {
        if (error.code !== '42P01') showToast(`Could not load saved contacts: ${error.message}`);
        return;
      }
      setSavedLocalContacts(
        (data || []).map((row) => {
          const nameParts = (row.contact_name || '').trim().split(/\s+/);
          const firstName = nameParts[0] || '';
          const lastName = nameParts.slice(1).join(' ');
          const matchedHandle = row.matched_user_id
            ? profileMap[row.matched_user_id]?.handle || ''
            : '';
          return {
            id: String(row.id),
            firstName,
            lastName,
            phone: row.contact_phone || '',
            username: matchedHandle,
            email: row.contact_email || '',
          };
        })
      );
    })();
    return () => { cancelled = true; };
  }, [userId, profileMap]);
  async function handleCreateCommunity(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    const name = commName.trim();
    if (!name) return;
    const slug = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;
    const { data, error } = await supabase
      .from('communities')
      .insert({
        creator_id: userId,
        name,
        slug,
        category: commCategory,
        description: commDesc.trim() || null,
        rules: commRules.trim() || null,
        is_private: false,
      })
      .select()
      .single();
    if (error) {
      alert(error.message);
      return;
    }
    if (data) {
      await supabase.from('community_members').insert({
        community_id: data.id,
        user_id: userId,
        role: 'admin',
      });
    }
    setCommName('');
    setCommDesc('');
    setCommRules('');
    setShowCommunityModal(false);
    await loadAllData(userId);
  }
  async function handleToggleJoinCommunity(communityId: number) {
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    const existing = communityMembers.find(
      (m) => m.community_id === communityId && m.user_id === userId
    );
    if (existing) {
      await supabase.from('community_members').delete().eq('id', existing.id);
    } else {
      await supabase.from('community_members').insert({
        community_id: communityId,
        user_id: userId,
        role: 'member',
      });
    }
    await loadAllData(userId);
  }
  // BLIPNUVIA audio/video calling — Supabase call_sessions + LiveKit token route.
  async function getCallAccessToken(): Promise<string> {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    const token = data.session?.access_token;
    if (!token) throw new Error('Your session has expired. Please sign in again.');
    return token;
  }
  async function loadCallHistory(userId: string) {
    if (!supabase || !userId) return;
    const { data, error } = await supabase
      .from('call_sessions')
      .select('*')
      .or(`caller_id.eq.${userId},callee_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) {
      console.error('Could not load BLIPNUVIA call history:', error);
      return;
    }
    const rows = (data || []) as CallSessionRecord[];
    setCallHistory(rows);
    const incoming = rows.find((row) => row.callee_id === userId && row.status === 'ringing');
    setActiveCall(incoming || null);
  }
  function upsertCallSession(row: CallSessionRecord, userId: string) {
    if (!row?.id) return;
    setCallHistory((previous) => [row, ...previous.filter((item) => item.id !== row.id)]
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
      .slice(0, 50));
    setActiveCall((current) => {
      if (['ended', 'declined', 'missed'].includes(row.status)) {
        return current?.id === row.id ? null : current;
      }
      if (row.status === 'ringing' && row.callee_id === userId) return row;
      if (current?.id === row.id) return row;
      return current;
    });
  }
  async function startCall(calleeId: string, callType: 'audio' | 'video') {
    if (!supabase || !userId) { setShowAuthModal(true); return; }
    if (!calleeId || calleeId === userId) return;
    const targetProfile = profiles.find((profile) => profile.id === calleeId);
    const targetHandle = (targetProfile?.handle || '').toLowerCase();
    if (targetHandle && blockedHandles.some((handle) => handle.replace(/^@/, '').toLowerCase() === targetHandle)) {
      showToast('You cannot call an account you have blocked.');
      return;
    }
    if (targetHandle && mutedCallChats.some((handle) => handle.replace(/^@/, '').toLowerCase() === targetHandle)) {
      showToast('Calls from this conversation are muted.');
      return;
    }
    try {
      const roomName = `blipnuvia-${callType}-${userId.slice(0, 8)}-${calleeId.slice(0, 8)}-${typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`}`;
      const { data, error } = await supabase.from('call_sessions').insert({
        room_name: roomName,
        caller_id: userId,
        callee_id: calleeId,
        call_type: callType,
        status: 'ringing',
      }).select('*').single();
      if (error) throw error;
      const row = data as CallSessionRecord;
      upsertCallSession(row, userId);
      setActiveCall(row);
      if (typeof sendNotification === 'function') {
        try {
          await sendNotification({
            recipientId: calleeId,
            type: callType === 'video' ? 'incoming_video_call' : 'incoming_audio_call',
            title: callType === 'video' ? 'Incoming video call' : 'Incoming audio call',
            body: `${currentUserProfile?.full_name || currentUserProfile?.handle || 'Someone'} is calling you.`,
            dedupKey: `call:${row.id}`,
            dedupWindowSeconds: 30,
          });
        } catch (notificationError) {
          console.warn('Call created, but notification could not be sent:', notificationError);
        }
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not start the call.');
    }
  }
  async function acceptCall(call: CallSessionRecord) {
    if (!supabase || !userId) return;
    const startedAt = new Date().toISOString();
    const { data, error } = await supabase.from('call_sessions')
      .update({ status: 'accepted', started_at: startedAt })
      .eq('id', call.id).eq('callee_id', userId).select('*').single();
    if (error) { showToast(error.message); return; }
    upsertCallSession(data as CallSessionRecord, userId);
  }
  async function declineCall(call: CallSessionRecord) {
    if (!supabase || !userId) return;
    const { data, error } = await supabase.from('call_sessions')
      .update({ status: 'declined', ended_at: new Date().toISOString() })
      .eq('id', call.id).eq('callee_id', userId).select('*').single();
    if (error) { showToast(error.message); return; }
    upsertCallSession(data as CallSessionRecord, userId);
    setActiveCall(null);
  }
  async function hangUpCall(call: CallSessionRecord) {
    if (!supabase || !userId) return;
    const endedAt = new Date();
    const startedAt = call.started_at ? new Date(call.started_at) : new Date(call.created_at);
    const durationSeconds = call.status === 'accepted' && Number.isFinite(startedAt.getTime())
      ? Math.max(0, Math.floor((endedAt.getTime() - startedAt.getTime()) / 1000)) : 0;
    const { data, error } = await supabase.from('call_sessions')
      .update({ status: 'ended', ended_at: endedAt.toISOString(), duration_seconds: durationSeconds })
      .eq('id', call.id).select('*').single();
    if (error) { showToast(error.message); return; }
    upsertCallSession(data as CallSessionRecord, userId);
    setActiveCall(null);
  }
  useEffect(() => {
    if (!supabase || !userId) {
      setCallHistory([]);
      setActiveCall(null);
      return;
    }
    let mounted = true;
    void loadCallHistory(userId);
    const channel = supabase.channel(`call-sessions-${userId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'call_sessions', filter: `callee_id=eq.${userId}`,
      }, (payload) => {
        if (!mounted || payload.eventType === 'DELETE') return;
        upsertCallSession(payload.new as CallSessionRecord, userId);
      })
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'call_sessions', filter: `caller_id=eq.${userId}`,
      }, (payload) => {
        if (!mounted || payload.eventType === 'DELETE') return;
        upsertCallSession(payload.new as CallSessionRecord, userId);
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.error('BLIPNUVIA call realtime subscription status:', status);
        }
      });
    return () => {
      mounted = false;
      void supabase?.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);
  // Chat Voice Note Helpers
  async function startChatVoiceRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chatAudioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chatAudioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chatAudioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        setChatVoiceBlob(blob);
        setChatVoiceUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      chatMediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingChatVoice(true);
      setChatVoiceSeconds(0);
      chatVoiceTimerRef.current = setInterval(() => {
        setChatVoiceSeconds((s) => s + 1);
      }, 1000);
    } catch {
      showToast('Microphone permission denied or unavailable.');
    }
  }
  function stopChatVoiceRecording() {
    if (chatMediaRecorderRef.current && isRecordingChatVoice) {
      chatMediaRecorderRef.current.stop();
      setIsRecordingChatVoice(false);
      if (chatVoiceTimerRef.current) {
        clearInterval(chatVoiceTimerRef.current);
        chatVoiceTimerRef.current = null;
      }
    }
  }
  function clearChatVoiceDraft() {
    if (isRecordingChatVoice) stopChatVoiceRecording();
    if (chatVoiceUrl) URL.revokeObjectURL(chatVoiceUrl);
    setChatVoiceBlob(null);
    setChatVoiceUrl('');
    setChatVoiceSeconds(0);
  }
  async function handleSendMessage(
    e?: React.FormEvent,
    customPayload?: {
      text?: string;
      localAttachment?: LocalChatAttachment;
    }
  ) {
    if (e) e.preventDefault();
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    const handle = (activeConversationHandle || msgRecipientHandle).trim().replace(/^@/, '');
    const body = (customPayload?.text ?? msgBody).trim();
    const hasVoice = Boolean(chatVoiceBlob);
    if (!handle || (!body && !msgAttachmentFile && !hasVoice && !selectedGifUrl && !customPayload?.localAttachment)) {
      return;
    }
    if (msgAttachmentFile) {
      const maxBytes = 30 * 1024 * 1024;
      if (msgAttachmentFile.size > maxBytes) {
        showToast('Attachments must be 30 MB or smaller.');
        return;
      }
      const allowed = /^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime)|audio\/(mpeg|mp3|wav|x-wav|ogg|webm|mp4|aac|m4a|x-m4a)|application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document|vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet|vnd\.openxmlformats-officedocument\.presentationml\.presentation)|text\/(plain|csv))$/i;
      if (msgAttachmentFile.type && !allowed.test(msgAttachmentFile.type)) {
        showToast('This file type is not supported.');
        return;
      }
    }
    if (blockedHandles.includes(handle.toLowerCase())) {
      showToast('Unblock this account before sending messages.');
      return;
    }
    setSendingMsg(true);
    try {
      let mediaUrl: string | null = null;
      if (msgAttachmentFile) {
        mediaUrl = await uploadFileToSupabaseStorage(msgAttachmentFile, 'messages');
      } else if (chatVoiceBlob) {
        const voiceFile = new File([chatVoiceBlob], `voice-${Date.now()}.webm`, {
          type: chatVoiceBlob.type || 'audio/webm',
        });
        try {
          mediaUrl = await uploadFileToSupabaseStorage(voiceFile, 'messages');
        } catch {
          mediaUrl = null;
        }
      }
      mediaUrl = selectedGifUrl || mediaUrl;
      const resolvedBody =
        body ||
        (hasVoice
          ? `🎤 Voice note (${chatVoiceSeconds}s)`
          : customPayload?.localAttachment?.sticker
          ? customPayload.localAttachment.sticker
          : customPayload?.localAttachment?.sharedPostId
          ? `Shared BlipNuvia post #${customPayload.localAttachment.sharedPostId}`
          : mediaUrl
          ? (selectedGifUrl ? (selectedGifType === 'stickers' ? 'Sent a sticker' : 'Sent a GIF') : 'Sent an attachment')
          : '');
      const payload: Record<string, unknown> = {
        sender_id: userId,
        recipient_handle: handle,
        body: resolvedBody,
      };
      if (mediaUrl) payload.media_url = mediaUrl;
      const { data: insertedMessage, error } = await supabase.from('messages').insert(payload).select('id').single();
      if (error) throw error;
      if (insertedMessage?.id && body) {
        if (undoMessageTimerRef.current) clearTimeout(undoMessageTimerRef.current);
        setUndoMessage({ id: Number(insertedMessage.id), body });
        undoMessageTimerRef.current = setTimeout(() => setUndoMessage(null), 7000);
      }
      const threadKey = handle.toLowerCase();
      if (hasVoice && chatVoiceUrl) {
        setLocalChatAttachments((prev) => ({
          ...prev,
          [threadKey]: [
            ...(prev[threadKey] || []),
            {
              kind: 'voice',
              audioUrl: mediaUrl || chatVoiceUrl,
              duration: chatVoiceSeconds,
            },
          ],
        }));
        setChatVoiceBlob(null);
        setChatVoiceUrl('');
        setChatVoiceSeconds(0);
      } else if (customPayload?.localAttachment) {
        setLocalChatAttachments((prev) => ({
          ...prev,
          [threadKey]: [...(prev[threadKey] || []), customPayload.localAttachment!],
        }));
      }
      setMsgBody('');
      setMsgAttachmentFile(null);
      setSelectedGifUrl(null);
      setSelectedGifType(null);
      setShowGifPicker(false);
      setShowChatPlusMenu(false);
      setShowChatStickers(false);
      setActiveConversationHandle(handle);
      await loadAllData(userId);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSendingMsg(false);
    }
  }
  async function handleCopyMessage(message: MessageItem) {
    try {
      await navigator.clipboard.writeText(message.body);
      showToast('Copied');
    } catch {
      showToast('Could not copy this message on this device.');
    }
  }
  async function handleEditMessage(message: MessageItem) {
    if (!supabase || !userId || message.sender_id !== userId || !messageEditBody.trim()) return;
    const updatedBody = messageEditBody.trim();
    const { error } = await supabase.from('messages').update({ body: updatedBody, edited_at: new Date().toISOString() }).eq('id', message.id).eq('sender_id', userId);
    if (error) { showToast(error.message); return; }
    setMessages((current) => current.map((item) => item.id === message.id ? { ...item, body: updatedBody, edited_at: new Date().toISOString() } : item));
    setMessageEditId(null);
    setMessageEditBody('');
  }
  async function handleDeleteMessage(message: MessageItem) {
    if (!supabase || !userId || message.sender_id !== userId) return;
    const { error } = await supabase.from('messages').delete().eq('id', message.id).eq('sender_id', userId);
    if (error) { showToast(error.message); return; }
    setMessages((current) => current.filter((item) => item.id !== message.id));
  }
  async function handleUndoMessage() {
    if (!supabase || !undoMessage || !userId) return;
    const pending = undoMessage;
    const { error } = await supabase.from('messages').delete().eq('id', pending.id).eq('sender_id', userId);
    if (error) { showToast(error.message); return; }
    setMessages((current) => current.filter((item) => item.id !== pending.id));
    setMsgBody(pending.body);
    setUndoMessage(null);
    if (undoMessageTimerRef.current) clearTimeout(undoMessageTimerRef.current);
  }
  async function handleDeleteAccount() {
    if (!supabase || !userId || deleteAccountText !== 'DELETE') return;
    setDeleteAccountBusy(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) throw new Error('Your session has expired. Sign in again and retry.');
      const response = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmation: 'DELETE' }),
      });
      const result: { error?: string } = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Account deletion failed.');
      await supabase.auth.signOut();
      setProfiles((items) => items.filter((item) => item.id !== userId));
      setPosts((items) => items.filter((item) => (item.author_id || item.user_id) !== userId));
      setMessages([]);
      setDeleteAccountOpen(false);
      setDeleteAccountText('');
      setScreen('home');
      showToast('Your account deletion request has been completed.');
    } catch (error: unknown) {
      showToast(error instanceof Error ? error.message : 'Account deletion failed.');
    } finally {
      setDeleteAccountBusy(false);
    }
  }
  useEffect(() => {
    if (!coverFile) {
      setCoverPreviewUrl('');
      setCoverCropZoom(1);
      setCoverCropX(50);
      setCoverCropY(50);
      return;
    }
    const previewUrl = URL.createObjectURL(coverFile);
    setCoverPreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [coverFile]);
  async function createCroppedCoverImage(file: File): Promise<File> {
    const imageUrl = URL.createObjectURL(file);
    try {
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('Could not read the selected cover image.'));
        image.src = imageUrl;
      });
      const outputWidth = 1500;
      const outputHeight = 560;
      const canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Your browser could not prepare the cover crop.');
      const baseScale = Math.max(outputWidth / image.width, outputHeight / image.height);
      const scale = baseScale * coverCropZoom;
      const drawWidth = image.width * scale;
      const drawHeight = image.height * scale;
      const overflowX = Math.max(0, drawWidth - outputWidth);
      const overflowY = Math.max(0, drawHeight - outputHeight);
      const offsetX = -(overflowX * coverCropX / 100);
      const offsetY = -(overflowY * coverCropY / 100);
      context.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => result ? resolve(result) : reject(new Error('Could not create the cropped cover image.')), 'image/jpeg', 0.92);
      });
      const baseName = file.name.replace(/\\.[^.]+$/, '') || 'blipnuvia-cover';
      return new File([blob], `${baseName}-cropped.jpg`, { type: 'image/jpeg', lastModified: Date.now() });
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  }
  function handleProfileBannerVideoSelect(file?: File | null) {
    setProfileBannerVideoError('');
    if (!file) return;
    const supportedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    if (!supportedTypes.includes((file.type || '').split(';')[0].trim().toLowerCase())) {
      setProfileBannerVideoError('Unsupported video MIME type. Choose MP4, WebM, or QuickTime/MOV.');
      if (profileBannerVideoInputRef.current) profileBannerVideoInputRef.current.value = '';
      return;
    }
    if (file.size > PROFILE_BANNER_VIDEO_MAX_SIZE) {
      setProfileBannerVideoError('Banner video must be 50 MB or smaller.');
      if (profileBannerVideoInputRef.current) profileBannerVideoInputRef.current.value = '';
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.onloadedmetadata = () => {
      URL.revokeObjectURL(objectUrl);
      const duration = probe.duration;
      if (!Number.isFinite(duration) || duration <= 0) {
        setProfileBannerVideoError('Could not read the video duration. Please choose another video.');
        return;
      }
      if (duration > PROFILE_BANNER_VIDEO_MAX_DURATION) {
        setProfileBannerVideoError('Banner video must be 15 seconds or shorter.');
        if (profileBannerVideoInputRef.current) profileBannerVideoInputRef.current.value = '';
        return;
      }
      setProfileBannerVideo(file);
      setProfileBannerVideoPreview(URL.createObjectURL(file));
      setProfileBannerMode('live');
    };
    probe.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setProfileBannerVideoError('This video cannot be previewed by your browser. Try MP4 or WebM.');
    };
    probe.src = objectUrl;
  }
  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId) return;
    setSavingSettings(true);
    try {
      let avatarUrl = currentUserProfile?.avatar_url || null;
      let coverUrl = currentUserProfile?.cover_url || null;
      if (avatarFile) {
        avatarUrl = await uploadFileToSupabaseStorage(avatarFile, 'avatars');
      }
      if (coverFile) {
        const croppedCover = await createCroppedCoverImage(coverFile);
        coverUrl = await uploadFileToSupabaseStorage(croppedCover, 'covers');
      }
      let bannerType: 'static' | 'live' = profileBannerMode;
      let liveBannerUrl = currentUserProfile?.live_banner_url || null;
      let liveBannerPath = currentUserProfile?.live_banner_path || null;
      let newlyUploadedBannerPath: string | null = null;
      if (bannerType === 'live') {
        if (profileBannerVideo) {
          const mime = (profileBannerVideo.type || '').split(';')[0].trim().toLowerCase();
          if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(mime)) {
            throw new Error('Live banner must be MP4, WebM, or QuickTime/MOV.');
          }
          if (profileBannerVideo.size > PROFILE_BANNER_VIDEO_MAX_SIZE) {
            throw new Error(`Live banner exceeds the configured ${Math.round(PROFILE_BANNER_VIDEO_MAX_SIZE / (1024 * 1024))} MB size limit.`);
          }
          const objectUrl = URL.createObjectURL(profileBannerVideo);
          try {
            const duration = await new Promise<number>((resolve, reject) => {
              const probe = document.createElement('video');
              probe.preload = 'metadata';
              probe.onloadedmetadata = () => resolve(probe.duration);
              probe.onerror = () => reject(new Error('Could not verify live banner video duration.'));
              probe.src = objectUrl;
            });
            if (!Number.isFinite(duration) || duration <= 0 || duration > PROFILE_BANNER_VIDEO_MAX_DURATION) {
              throw new Error('Live banner video must have a valid duration of 15 seconds or less.');
            }
          } finally {
            URL.revokeObjectURL(objectUrl);
          }
          const safeFileName = profileBannerVideo.name
            .replace(/[^a-zA-Z0-9._-]/g, '_')
            .replace(/^\.+/, '')
            .slice(-120) || 'banner-video.mp4';
          const livePath = `${userId}/banners/${Date.now()}-${safeFileName}`;
          const { error: bannerUploadError } = await supabase.storage
            .from('blipnuvia-media')
            .upload(livePath, profileBannerVideo, { cacheControl: '3600', upsert: false, contentType: mime });
          if (bannerUploadError) throw new Error(`Live banner upload failed: ${bannerUploadError.message}`);
          newlyUploadedBannerPath = livePath;
          const { data: bannerPublicUrlData } = supabase.storage.from('blipnuvia-media').getPublicUrl(livePath);
          liveBannerUrl = bannerPublicUrlData?.publicUrl || null;
          if (!liveBannerUrl) {
            await supabase.storage.from('blipnuvia-media').remove([livePath]);
            newlyUploadedBannerPath = null;
            throw new Error('Could not resolve uploaded live banner URL.');
          }
          liveBannerPath = livePath;
        }
        if (!liveBannerUrl) throw new Error('Choose a live banner video before saving.');
      } else {
        liveBannerUrl = null;
        liveBannerPath = null;
      }
      const cleanHandle = editHandle
        .trim()
        .replace(/^@/, '')
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '');
      const { error } = await supabase.from('profiles').upsert({
        id: userId,
        full_name: editFullName.trim() || null,
        handle: cleanHandle || null,
        bio: editBio.trim() || null,
        profile_type: editProfileType,
        about: editAbout.trim() || null,
        website: editWebsite.trim() || null,
        location: editLocation.trim() || null,
        avatar_url: avatarUrl,
        cover_url: coverUrl,
        banner_type: bannerType,
        live_banner_url: liveBannerUrl,
        live_banner_path: liveBannerPath,
      });
      if (error) {
        if (newlyUploadedBannerPath) await supabase.storage.from('blipnuvia-media').remove([newlyUploadedBannerPath]);
        throw error;
      }
      if (currentUserProfile?.live_banner_path && currentUserProfile.live_banner_path !== liveBannerPath) {
        const { error: oldBannerCleanupError } = await supabase.storage
          .from('blipnuvia-media')
          .remove([currentUserProfile.live_banner_path]);
        if (oldBannerCleanupError) console.warn('Old live banner cleanup failed:', oldBannerCleanupError.message);
      }
      setAvatarFile(null);
      setCoverFile(null);
      setSettingsSavedBanner('Profile updated successfully.');
      setTimeout(() => setSettingsSavedBanner(''), 3000);
      await loadAllData(userId);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Could not save profile settings.');
    } finally {
      setSavingSettings(false);
    }
  }
  // BLIPNUVIA AI: Voice Recording Helpers
  async function startAudioRecording() {
    setAiError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        setRecordedAudioBlob(blob);
        setRecordedAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingAudio(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setAiError('Microphone permission denied or unsupported in this browser.');
    }
  }
  function stopAudioRecording() {
    if (mediaRecorderRef.current && isRecordingAudio) {
      mediaRecorderRef.current.stop();
      setIsRecordingAudio(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    }
  }
  function fileToBase64(file: Blob): Promise<{ base64: string; mimeType: string }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1] || '';
        resolve({ base64, mimeType: file.type || 'application/octet-stream' });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  async function handleAskAI(promptOverride?: string) {
    const prompt = (promptOverride ?? aiInput).trim();
    if ((!prompt && !aiImageFile && !aiVideoFile && !aiDocFile && !recordedAudioBlob) || aiLoading) {
      return;
    }
    setAiError('');
    setShowAiPlusMenu(false);
    const currentImagePreview = aiImagePreview;
    const currentVideoPreview = aiVideoPreview;
    const currentFileName = aiDocFile?.name;
    const hasAudio = Boolean(recordedAudioBlob);
    setAiMessages((prev) => [
      ...prev,
      {
        role: 'user',
        text:
          prompt ||
          (hasAudio
            ? 'Sent voice note to BlipNuvia AI'
            : aiVideoFile
            ? `Analyze video: ${aiVideoFile.name}`
            : aiDocFile
            ? `Review file: ${aiDocFile.name}`
            : 'Analyze uploaded photo'),
        imagePreview: currentImagePreview || undefined,
        videoPreview: currentVideoPreview || undefined,
        fileName: currentFileName,
        hasAudio,
      },
    ]);
    if (!promptOverride) setAiInput('');
    setAiLoading(true);
    try {
      let enrichedPrompt =
        prompt ||
        (hasAudio
          ? 'Listen to my recorded voice note and respond helpfully.'
          : aiVideoFile
          ? `Analyze this uploaded video (${aiVideoFile.name}).`
          : aiDocFile
          ? `Summarize and help me work with this uploaded file (${aiDocFile.name}).`
          : 'Describe and analyze this image.');
      if (aiDocFile) {
        const isPlainText =
          aiDocFile.type.startsWith('text/') ||
          /\.(txt|md|csv|json)$/i.test(aiDocFile.name);
        if (isPlainText) {
          const textSnippet = (await aiDocFile.text()).slice(0, 6000);
          enrichedPrompt = `${enrichedPrompt}\n\n[Attached File: ${aiDocFile.name}]\n${textSnippet}`;
        } else {
          enrichedPrompt = `${enrichedPrompt}\n\n[Attached File: ${aiDocFile.name} (${aiDocFile.type || 'document'})]`;
        }
      }
      if (aiVideoFile) {
        enrichedPrompt = `${enrichedPrompt}\n\n[Attached Video: ${aiVideoFile.name} (${Math.round(aiVideoFile.size / 1024)} KB)]`;
      }
      const payload: Record<string, unknown> = {
        prompt: enrichedPrompt,
      };
      if (aiImageFile) {
        const imgData = await fileToBase64(aiImageFile);
        payload.imageBase64 = imgData.base64;
        payload.imageMimeType = imgData.mimeType;
      }
      if (recordedAudioBlob) {
        const audioData = await fileToBase64(recordedAudioBlob);
        payload.audioBase64 = audioData.base64;
        payload.audioMimeType = audioData.mimeType;
      }
      setAiImageFile(null);
      setAiImagePreview('');
      setAiVideoFile(null);
      setAiVideoPreview('');
      setAiDocFile(null);
      if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
      setRecordedAudioBlob(null);
      setRecordedAudioUrl('');
      setRecordingSeconds(0);
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const errMsg = typeof data?.error === 'string' ? data.error : '';
        const friendlyMsg = /quota|exceeded|429|rate[- ]?limit|resource_exhausted/i.test(errMsg)
          ? 'BLIPNUVIA AI is currently taking a breather due to free-tier usage limits. Try again in a bit.'
          : errMsg || 'BLIPNUVIA AI could not process that request. Please try again.';
        setAiMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: friendlyMsg,
          },
        ]);
      } else {
        setAiMessages((prev) => [
          ...prev,
          { role: 'assistant', text: data.reply || 'No response generated.' },
        ]);
      }
    } catch {
      setAiMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Network error reaching BLIPNUVIA AI.' },
      ]);
    } finally {
      setAiLoading(false);
    }
  }
  function openAvatarQuickActions(targetUid: string) {
    if (!targetUid || targetUid === userId) return;
    const target = profileMap[targetUid];
    if (target) setQuickActionProfile(target);
  }
  async function handleQuickAvatarUpload(file?: File) {
    if (!file) return;
    if (!supabase || !userId) { setShowAuthModal(true); return; }
    if (!file.type.startsWith('image/')) { showToast('Please choose an image file.'); return; }
    setAvatarUploading(true);
    try {
      const avatarUrl = await uploadFileToSupabaseStorage(file, 'avatars');
      const { error } = await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('id', userId);
      if (error) throw error;
      setProfiles((previous) => previous.map((profile) => profile.id === userId ? { ...profile, avatar_url: avatarUrl } : profile));
      showToast('Profile photo updated.');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not upload your profile photo.');
    } finally {
      setAvatarUploading(false);
      if (profileAvatarInputRef.current) profileAvatarInputRef.current.value = '';
    }
  }
  function openQuickMessage(profile: Profile) {
    setQuickActionProfile(null);
    setScreen('inbox');
    setInboxSection('chats');
    setActiveConversationHandle(profile.handle || '');
    setMsgRecipientHandle(profile.handle || '');
    setShowChatComposer(false);
  }
  function openQuickCall(profile: Profile, type: 'audio' | 'video') {
    setQuickActionProfile(null);
    void startCall(profile.id, type);
  }
  function openUserProfile(targetUid: string) {
    if (!targetUid) return;
    if (targetUid === userId) {
      setProfileTab('posts');
      setScreen('profile');
    } else {
      setViewingProfileId(targetUid);
      setProfileTab('posts');
      setScreen('public_profile');
    }
  }
  function openCommunityDetail(commId: number) {
    setActiveCommunityDetailId(commId);
    setScreen('community_detail');
  }
  const followingIds = useMemo(() => {
    if (!userId) return new Set<string>();
    return new Set(follows.filter((f) => f.follower_id === userId).map((f) => f.following_id));
  }, [follows, userId]);
  const followerIds = useMemo(() => {
    if (!userId) return new Set<string>();
    return new Set(follows.filter((f) => f.following_id === userId).map((f) => f.follower_id));
  }, [follows, userId]);
  const joinedCommunityIds = useMemo(() => {
    if (!userId) return new Set<number>();
    return new Set(
      communityMembers.filter((m) => m.user_id === userId).map((m) => m.community_id)
    );
  }, [communityMembers, userId]);
  function canSeeOnlineStatus(targetUid: string) {
    if (!targetUid) return false;
    if (targetUid === userId) return userSettings.activeStatusVisibility !== 'none';
    const targetProf = profileMap[targetUid];
    if (userSettings.activeStatusVisibility === 'none') return false;
    const isConnection = followingIds.has(targetUid) || followerIds.has(targetUid);
    if (userSettings.activeStatusVisibility === 'followers' && !isConnection) return false;
    return Boolean(targetProf?.is_online || isConnection);
  }
  // Filtered Sounds List for Sounds Hub & In-Editor Sound Picker
  function filterSoundsByTabAndQuery(activeTab: SoundTab, queryStr: string): SoundItem[] {
    const q = queryStr.trim().toLowerCase();
    let list = sounds.filter((s) => {
      if (s.creator_id === userId) return true;
      if (s.is_public === false) return false;
      if (s.moderation_status && s.moderation_status !== 'approved') return false;
      return true;
    });
    if (activeTab === 'Trending') {
      list = [...list].sort(
        (a, b) => (soundUsageCounts[b.id] || 0) - (soundUsageCounts[a.id] || 0)
      );
    } else if (activeTab === 'Original') {
      list = list.filter((s) => s.sound_type !== 'voice');
    } else if (activeTab === 'Voice Clips') {
      list = list.filter((s) => s.sound_type === 'voice');
    } else if (activeTab === 'Your Audio') {
      list = list.filter((s) => s.creator_id === userId);
    } else if (activeTab === 'Favorites') {
      list = list.filter((s) => favoriteSoundIds.has(s.id));
    } else if (activeTab === 'Recently Used') {
      const orderMap: Record<string, number> = {};
      recentSoundIds.forEach((id, idx) => {
        orderMap[id] = idx;
      });
      list = list
        .filter((s) => orderMap[s.id] !== undefined)
        .sort((a, b) => orderMap[a.id] - orderMap[b.id]);
    } else {
      // Recommended: combine real usage counts + freshness
      list = [...list].sort((a, b) => {
        const usageDiff = (soundUsageCounts[b.id] || 0) - (soundUsageCounts[a.id] || 0);
        if (usageDiff !== 0) return usageDiff;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    }
    if (q) {
      list = list.filter((s) => {
        const creator = profileMap[s.creator_id];
        return (
          s.title.toLowerCase().includes(q) ||
          (s.artist_name || '').toLowerCase().includes(q) ||
          (s.category || '').toLowerCase().includes(q) ||
          (creator?.full_name || '').toLowerCase().includes(q) ||
          (creator?.handle || '').toLowerCase().includes(q)
        );
      });
    }
    return list;
  }
  const filteredSoundsHubList = useMemo(
    () => filterSoundsByTabAndQuery(soundTab, soundSearchQuery),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sounds, soundTab, soundSearchQuery, soundUsageCounts, favoriteSoundIds, recentSoundIds, userId, profileMap]
  );
  const filteredEditorSoundsList = useMemo(
    () => filterSoundsByTabAndQuery(editorSoundTab, editorSoundSearch),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sounds, editorSoundTab, editorSoundSearch, soundUsageCounts, favoriteSoundIds, recentSoundIds, userId, profileMap]
  );
  const visibleCommunities = useMemo(
    () => communities.filter((community) =>
      community.is_adult_only !== true ||
      (currentUserProfile?.is_adult === true && currentUserProfile.age_tier === 'adult')
    ),
    [communities, currentUserProfile]
  );
  // Visibility-aware & muted-keyword-aware visible posts
  useEffect(() => {
    setSavedProfileIds([]);
    if (!supabase || !userId) return;
    supabase.from('saved_profiles').select('profile_id').then(({ data }) => setSavedProfileIds((data || []).map((r) => String(r.profile_id))));
  }, [userId]);
  useEffect(() => {
    if (!userId || openedProfileLink.current) return;
    openedProfileLink.current = true;
    const url = new URL(window.location.href);
    const id = url.searchParams.get('profile');
    if (!id) return;
    openUserProfile(id);
    url.searchParams.delete('profile');
    window.history.replaceState(null, '', url.toString());
  }, [userId]);
  async function toggleSavedProfile(id: string) {
    if (!supabase || !userId) { setShowAuthModal(true); return; }
    const saved = savedProfileIds.includes(id);
    const { error } = saved
      ? await supabase.from('saved_profiles').delete().match({ saver_id: userId, profile_id: id })
      : await supabase.from('saved_profiles').insert({ saver_id: userId, profile_id: id });
    if (error) { showToast('That did not save. Try again.'); return; }
    setSavedProfileIds((ids) => saved ? ids.filter((x) => x !== id) : [...ids, id]);
  }
  const visiblePosts = useMemo(() => {
    return posts.filter((p) => {
      const authorUid = p.author_id || p.user_id || '';
      if (p.is_adult_only === true && (!currentUserProfile?.is_adult || currentUserProfile.age_tier !== 'adult')) return false;
      if (authorUid === userId) return true;
      if (p.visibility === 'private') return false;
      if (p.visibility === 'followers') return followingIds.has(authorUid);
      if (userSettings.mutedKeywords.length > 0) {
        const hay = `${p.title || ''} ${p.body || ''} ${p.tag || ''}`.toLowerCase();
        if (userSettings.mutedKeywords.some((kw) => kw && hay.includes(kw.toLowerCase()))) {
          return false;
        }
      }
      return true;
    });
  }, [posts, userId, followingIds, userSettings.mutedKeywords, currentUserProfile]);
  // Personalized For You ranking using real engagement signals + freshness + user interests
  const personalizedForYouPosts = useMemo(() => {
    const likeCounts: Record<number, number> = {};
    likes.forEach((l) => {
      likeCounts[l.post_id] = (likeCounts[l.post_id] || 0) + 1;
    });
    const commentCounts: Record<number, number> = {};
    comments.forEach((c) => {
      commentCounts[c.post_id] = (commentCounts[c.post_id] || 0) + 1;
    });
    const saveCounts: Record<number, number> = {};
    savedPosts.forEach((s) => {
      saveCounts[s.post_id] = (saveCounts[s.post_id] || 0) + 1;
    });
    const interestSet = new Set(
      userSettings.preferredTopics.map((t) => t.toLowerCase())
    );
    return [...visiblePosts].sort((a, b) => {
      const score = (post: Post) => {
        const authorUid = post.author_id || post.user_id || '';
        const ageHours = Math.max(
          1,
          (Date.now() - new Date(post.created_at).getTime()) / (1000 * 60 * 60)
        );
        const freshness = Math.max(0, 48 - Math.min(48, ageHours)) * 0.5;
        const engagement =
          (likeCounts[post.id] || 0) * 2 +
          (commentCounts[post.id] || 0) * 3 +
          (saveCounts[post.id] || 0) * 3;
        const followBoost = followingIds.has(authorUid) ? 4 : 0;
        const interestBoost =
          post.tag && interestSet.has(post.tag.toLowerCase()) ? 6 : 0;
        const videoBoost = post.type === 'video' ? 3 : 0;
        return freshness + engagement + followBoost + interestBoost + videoBoost;
      };
      return score(b) - score(a);
    });
  }, [visiblePosts, likes, comments, savedPosts, followingIds, userSettings.preferredTopics]);
  const filteredPosts = useMemo(() => {
    let list = homeTab === 'For You' ? [...personalizedForYouPosts] : [...visiblePosts];
    if (homeTab === 'Following') {
      list = list
        .filter((p) => {
          const author = p.author_id || p.user_id || '';
          return followingIds.has(author) || followerIds.has(author);
        })
        .sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    } else if (homeTab === 'Communities') {
      list = list.filter((p) => p.community_id !== null);
      if (selectedCommunityId !== null) {
        list = list.filter((p) => p.community_id === selectedCommunityId);
      }
    } else if (homeTab === 'Explore') {
      list = list.filter((p) => Boolean(p.media_url) || Boolean(p.tag));
    }
    const q = debouncedSearchQuery.toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const author = profileMap[p.author_id || p.user_id || ''];
        const comm = p.community_id ? communityMap[p.community_id] : null;
        return (
          (p.title || '').toLowerCase().includes(q) ||
          (p.body || p.content || '').toLowerCase().includes(q) ||
          (p.tag || '').toLowerCase().includes(q) ||
          (author?.full_name || '').toLowerCase().includes(q) ||
          (author?.handle || '').toLowerCase().includes(q) ||
          (comm?.name || '').toLowerCase().includes(q)
        );
      });
    }
    return list;
  }, [
    personalizedForYouPosts,
    visiblePosts,
    homeTab,
    followingIds,
    followerIds,
    selectedCommunityId,
    debouncedSearchQuery,
    profileMap,
    communityMap,
  ]);
  // Universal Search Results
  const universalSearchResults = useMemo(() => {
    const q = debouncedSearchQuery.toLowerCase();
    const matchedProfiles = profiles.filter(
      (pr) =>
        !q ||
        (pr.full_name || '').toLowerCase().includes(q) ||
        (pr.handle || '').toLowerCase().includes(q) ||
        (pr.bio || '').toLowerCase().includes(q) ||
        (pr.profile_type || '').toLowerCase().includes(q)
    );
    const matchedBusinesses = matchedProfiles.filter(
      (pr) => (pr.profile_type || '').toLowerCase() === 'business'
    );
    const matchedSounds = sounds.filter(
      (s) =>
        (s.is_public !== false || s.creator_id === userId) &&
        (!q ||
          s.title.toLowerCase().includes(q) ||
          (s.artist_name || '').toLowerCase().includes(q) ||
          (s.category || '').toLowerCase().includes(q))
    );
    const matchedPosts = visiblePosts.filter(
      (p) =>
        !q ||
        (p.title || '').toLowerCase().includes(q) ||
        (p.body || p.content || '').toLowerCase().includes(q) ||
        (p.tag || '').toLowerCase().includes(q)
    );
    const matchedVideos = matchedPosts.filter((p) => p.type === 'video');
    const matchedPhotos = matchedPosts.filter(
      (p) => p.type === 'photo' || (p.media_url && p.type !== 'video')
    );
    const matchedCommunities = communities.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q)
    );
    const allTopics = Array.from(
      new Set([
        'Technology',
        'Lifestyle',
        'Education',
        'Creativity',
        'Business',
        'Events',
        'Opportunities',
        ...visiblePosts.map((p) => p.tag).filter((t): t is string => Boolean(t)),
      ])
    ).filter((t) => !q || t.toLowerCase().includes(q));
    return {
      profiles: matchedProfiles,
      businesses: matchedBusinesses,
      sounds: matchedSounds,
      posts: matchedPosts,
      videos: matchedVideos,
      photos: matchedPhotos,
      communities: matchedCommunities,
      topics: allTopics,
    };
  }, [debouncedSearchQuery, profiles, sounds, userId, visiblePosts, communities]);
  // Derived Notifications from Real Database Activity
  const derivedNotifications = useMemo<NotificationItem[]>(() => {
    if (!userId) return [];
    const items: NotificationItem[] = [];
    const myPostIds = new Set(
      posts.filter((p) => (p.author_id || p.user_id) === userId).map((p) => p.id)
    );
    likes.forEach((l) => {
      if (myPostIds.has(l.post_id) && l.user_id !== userId) {
        const actor = profileMap[l.user_id];
        items.push({
          id: `like-${l.post_id}-${l.user_id}`,
          type: 'like',
          actor_id: l.user_id,
          post_id: l.post_id,
          text: `${actor?.full_name || actor?.handle || 'Someone'} liked your post.`,
          created_at: l.created_at || new Date().toISOString(),
        });
      }
    });
    comments.forEach((c) => {
      if (myPostIds.has(c.post_id) && c.author_id !== userId) {
        const actor = profileMap[c.author_id];
        items.push({
          id: `comment-${c.id}`,
          type: 'comment',
          actor_id: c.author_id,
          post_id: c.post_id,
          text: `${actor?.full_name || actor?.handle || 'Someone'} commented: "${c.body.slice(0, 60)}"`,
          created_at: c.created_at,
        });
      }
    });
    follows.forEach((f) => {
      if (f.following_id === userId) {
        const actor = profileMap[f.follower_id];
        items.push({
          id: `follow-${f.id}`,
          type: 'follow',
          actor_id: f.follower_id,
          text: `${actor?.full_name || actor?.handle || 'A member'} started following you.`,
          created_at: f.created_at,
        });
      }
    });
    liveNotifications.forEach((notification) => {
      items.push(notification);
    });
    if (currentUserProfile?.handle) {
      messages.forEach((m) => {
        if (
          m.recipient_handle.toLowerCase() === currentUserProfile.handle?.toLowerCase() &&
          m.sender_id !== userId &&
        !m.read_at
        ) {
          const sender = profileMap[m.sender_id];
          items.push({
            id: `msg-${m.id}`,
            type: 'message',
            actor_id: m.sender_id,
            text: `New message from ${sender?.full_name || sender?.handle || 'Member'}: "${m.body.slice(0, 50)}"`,
            created_at: m.created_at,
          });
        }
      });
    }
    return items.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [userId, posts, likes, comments, follows, messages, liveNotifications, profileMap, currentUserProfile]);
  const newFollowersNotifications = useMemo(
    () => derivedNotifications.filter((n) => n.type === 'follow'),
    [derivedNotifications]
  );
  const activityNotifications = useMemo(
    () => derivedNotifications.filter((n) => n.type === 'like' || n.type === 'comment'),
    [derivedNotifications]
  );
  // Friends / followed accounts with recent stories or updates for Inbox circular indicators
  const inboxFriendUpdates = useMemo(() => {
    const storyByAuthor: Record<string, StoryItem> = {};
    stories.forEach((s) => {
      if (!storyByAuthor[s.author_id]) storyByAuthor[s.author_id] = s;
    });
    const recentPostAuthorIds = new Set(
      visiblePosts
        .filter((p) => Date.now() - new Date(p.created_at).getTime() < 48 * 60 * 60 * 1000)
        .map((p) => p.author_id || p.user_id || '')
    );
    return profiles
      .filter((pr) => pr.id !== userId && (followingIds.has(pr.id) || followerIds.has(pr.id)))
      .map((pr) => ({
        profile: pr,
        story: storyByAuthor[pr.id] || null,
        hasNewUpdate: Boolean(storyByAuthor[pr.id]) || recentPostAuthorIds.has(pr.id),
      }))
      .sort((a, b) => Number(b.hasNewUpdate) - Number(a.hasNewUpdate));
  }, [profiles, userId, followingIds, followerIds, stories, visiblePosts]);
  // Conversation list grouped by handle, pinned first, filtered by Inbox search
  const conversations = useMemo(() => {
    if (!userId) return [];
    const myHandle = (currentUserProfile?.handle || '').toLowerCase();
    const map: Record<string, { handle: string; lastMsg: MessageItem; count: number }> = {};
    messages.forEach((m) => {
      const sender = profileMap[m.sender_id];
      const partnerHandle =
        m.sender_id === userId
          ? m.recipient_handle.toLowerCase()
          : (sender?.handle || m.recipient_handle).toLowerCase();
      if (!partnerHandle || partnerHandle === myHandle) return;
      if (!map[partnerHandle] || new Date(m.created_at) > new Date(map[partnerHandle].lastMsg.created_at)) {
        map[partnerHandle] = {
          handle: partnerHandle,
          lastMsg: m,
          count: (map[partnerHandle]?.count || 0) + 1,
        };
      } else {
        map[partnerHandle].count += 1;
      }
    });
    const q = chatsSearchQuery.trim().toLowerCase();
    return Object.values(map)
      .filter((c) => {
        if (!q) return true;
        const prof = handleToProfileMap[c.handle];
        return (
          c.handle.includes(q) ||
          (prof?.full_name || '').toLowerCase().includes(q) ||
          c.lastMsg.body.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const aPinned = pinnedChats.includes(a.handle) ? 1 : 0;
        const bPinned = pinnedChats.includes(b.handle) ? 1 : 0;
        if (aPinned !== bPinned) return bPinned - aPinned;
        return new Date(b.lastMsg.created_at).getTime() - new Date(a.lastMsg.created_at).getTime();
      });
  }, [
    messages,
    userId,
    currentUserProfile,
    profileMap,
    chatsSearchQuery,
    handleToProfileMap,
    pinnedChats,
  ]);
  useEffect(() => {
    setRequestState({}); setBlockedIds([]);
    if (!supabase || !userId) return;
    let live = true;
    supabase.from('message_request_state').select('other_id,status,updated_at').then(({ data }) => {
      if (live && data) setRequestState(Object.fromEntries(data.map((r) => [r.other_id as string, { status: r.status as string, updated_at: r.updated_at as string }])));
    });
    supabase.from('blocked_users').select('blocked_id').eq('blocker_id', userId).then(({ data }) => {
      if (live && data) setBlockedIds(data.map((r) => r.blocked_id as string));
    });
    return () => { live = false; };
  }, [userId]);
  const inboxConversations: typeof conversations = [];
  const requestConversations: typeof conversations = [];
  conversations.forEach((c) => {
    const pid = handleToProfileMap[c.handle]?.id;
    if (!pid) { inboxConversations.push(c); return; }
    if (blockedIds.includes(pid)) return;
    const state = requestState[pid];
    const cutoff = state?.status === 'deleted' ? new Date(state.updated_at).getTime() : 0;
    if (new Date(c.lastMsg.created_at).getTime() <= cutoff) return;
    const replied = messages.some((m) => m.sender_id === userId && m.recipient_handle.toLowerCase() === c.handle && new Date(m.created_at).getTime() > cutoff);
    (followingIds.has(pid) || replied || state?.status === 'accepted' ? inboxConversations : requestConversations).push(c);
  });
  async function answerRequest(otherId: string, status: 'accepted' | 'deleted') {
    if (!supabase || !userId) return;
    const row = { status, updated_at: new Date().toISOString() };
    const { error } = await supabase.from('message_request_state').upsert({ user_id: userId, other_id: otherId, ...row }, { onConflict: 'user_id,other_id' });
    if (error) { showToast('That did not save. Try again.'); return; }
    setRequestState((all) => ({ ...all, [otherId]: row }));
  }
  async function blockSender(otherId: string) {
    if (!supabase || !userId || !window.confirm('Block this person? They will not be able to message you.')) return;
    const { error } = await supabase.from('blocked_users').insert({ blocker_id: userId, blocked_id: otherId });
    if (error && error.code !== '23505') { showToast('Could not block. Try again.'); return; }
    setBlockedIds((ids) => [...ids, otherId]);
  }
  const shield = useBlipShield(userId, screen === 'inbox' && (inboxSection === 'chats' || inboxSection === 'contacts'), inboxSection === 'contacts', activeConversationHandle, Boolean(activeCall));
  const filteredConversations = inboxConversations.filter((conversation) => {
      const incomingUnread = messages.some((message) => {
        const senderHandle = (profileMap[message.sender_id]?.handle || '').toLowerCase();
        const recipientHandle = (currentUserProfile?.handle || '').toLowerCase();
        const target = conversation.handle.toLowerCase();
        return senderHandle === target &&
          message.recipient_handle.toLowerCase() === recipientHandle &&
          !message.read_at;
      });
      if (conversationFilter === 'unread') return incomingUnread;
      if (conversationFilter === 'starred') return starredChats.includes(conversation.handle);
      if (conversationFilter === 'archived') return archivedChats.includes(conversation.handle);
      if (conversationFilter === 'favourites') return favouriteChats.includes(conversation.handle) || chatSettings.some((c) => c.favourite && c.peer_id === handleToProfileMap[conversation.handle]?.id);
      if (archivedChats.includes(conversation.handle)) return false;
      if (conversationFilter === 'groups') return false;
      if (conversationFilter === 'unanswered') return conversation.lastMsg.sender_id !== userId;
      return true;
    });
  const activeThreadMessages = useMemo(() => {
    if (!userId || !activeConversationHandle) return [];
    const target = activeConversationHandle.toLowerCase();
    const myHandle = (currentUserProfile?.handle || '').toLowerCase();
    return messages.filter((m) => {
      const senderHandle = (profileMap[m.sender_id]?.handle || '').toLowerCase();
      const recipHandle = m.recipient_handle.toLowerCase();
      return (
        (m.sender_id === userId && recipHandle === target) ||
        (senderHandle === target && recipHandle === myHandle)
      );
    });
  }, [messages, userId, activeConversationHandle, currentUserProfile, profileMap]);
  const myPosts = useMemo(
    () =>
      posts
        .filter((p) => (p.author_id || p.user_id) === userId)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    [posts, userId]
  );
  const myFollowersCount = useMemo(
    () => (userId ? follows.filter((f) => f.following_id === userId).length : 0),
    [follows, userId]
  );
  const myTotalLikesReceived = useMemo(() => {
    const myPostIds = new Set(myPosts.map((p) => p.id));
    return likes.filter((l) => myPostIds.has(l.post_id)).length;
  }, [myPosts, likes]);
  const myTotalCommentsReceived = useMemo(() => {
    const myPostIds = new Set(myPosts.map((p) => p.id));
    return comments.filter((c) => myPostIds.has(c.post_id)).length;
  }, [myPosts, comments]);
  const unreadInboxCount = useMemo(() => {
    if (!currentUserProfile?.handle) return 0;
    return messages.filter(
      (m) =>
        m.recipient_handle.toLowerCase() === currentUserProfile.handle?.toLowerCase() &&
        m.sender_id !== userId &&
        !m.read_at
    ).length;
  }, [messages, currentUserProfile, userId]);
  function renderSoundRow(sound: SoundItem, mode: 'hub' | 'editor') {
    const creator = profileMap[sound.creator_id];
    const isPlaying = playingSoundId === sound.id;
    const isLoadingPlay = soundPlaybackLoadingId === sound.id;
    const isFav = favoriteSoundIds.has(sound.id);
    const usageCount = soundUsageCounts[sound.id] || 0;
    const permCheck = canUseSoundInCreation(sound);
    const isOwn = sound.creator_id === userId;
    return (
      <div
        key={sound.id}
        className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] hover:border-[rgb(var(--bn-jade)/0.5)] p-3.5 flex items-center justify-between gap-3 transition"
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => handleTogglePlaySound(sound)}
            aria-label={isPlaying ? 'Pause sound' : 'Preview sound'}
            className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 transition ${
              isPlaying
                ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] shadow-[0_0_16px_rgb(var(--bn-jade)/0.5)]'
                : 'bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]'
            }`}
          >
            {isLoadingPlay ? (
              <Loader2 size={16} className="animate-spin text-[rgb(var(--bn-jade))]" />
            ) : isPlaying ? (
              <Pause size={16} />
            ) : (
              <Play size={16} className="ml-0.5" />
            )}
          </button>
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setActiveSoundDetail(sound)}
                className="text-sm font-extrabold text-[rgb(var(--bn-text))] hover:text-[rgb(var(--bn-jade))] truncate text-left"
              >
                {sound.title}
              </button>
              <span className="px-2 py-0.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] text-[10px] font-bold border border-[rgb(var(--bn-jade)/0.3)]">
                {sound.sound_type === 'voice' ? 'Voice Clip' : 'Original'}
              </span>
              {!permCheck.allowed && (
                <span
                  title={permCheck.reason}
                  className="px-2 py-0.5 rounded-full bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))] text-[10px] font-bold inline-flex items-center gap-1"
                >
                  <Lock size={9} /> Restricted
                </span>
              )}
            </div>
            <p className="text-xs text-[rgb(var(--bn-text))] truncate">
              {sound.artist_name || creator?.full_name || 'BlipNuvia Creator'}
              {creator?.handle ? ` (@${creator.handle})` : ''}
            </p>
            <p className="text-[11px] text-[rgb(var(--bn-muted))] flex items-center gap-2 flex-wrap">
              <span>{sound.category || 'Original Audio'}</span>
              {sound.duration_seconds ? (
                <>
                  <span>·</span>
                  <span>{formatDurationSeconds(sound.duration_seconds)}</span>
                </>
              ) : null}
              {usageCount > 0 && (
                <>
                  <span>·</span>
                  <span className="text-[rgb(var(--bn-jade))] font-semibold">
                    {usageCount} {usageCount === 1 ? 'video' : 'videos'}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleToggleFavoriteSound(sound.id)}
            title={isFav ? 'Remove from Favorites' : 'Save to Favorites'}
            className={`h-8 w-8 rounded-full border flex items-center justify-center transition ${
              isFav
                ? 'bg-[rgb(var(--bn-jade)/0.2)] border-[rgb(var(--bn-jade))] text-[rgb(var(--bn-jade))]'
                : 'bg-[rgb(var(--bn-card))] border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))] hover:text-[rgb(var(--bn-text))]'
            }`}
          >
            <Bookmark size={14} className={isFav ? 'fill-[rgb(var(--bn-jade))]' : ''} />
          </button>
          {permCheck.allowed ? (
            <button
              type="button"
              onClick={() => handleSelectSoundForVideo(sound)}
              className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold shadow-[0_0_12px_rgb(var(--bn-jade)/0.35)]"
            >
              {mode === 'editor' && selectedSoundId === sound.id ? 'Selected' : 'Use Sound'}
            </button>
          ) : (
            <span
              title={permCheck.reason}
              className="px-3 py-1.5 rounded-full bg-[rgb(var(--bn-text)/0.05)] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-muted))] text-[11px] font-bold cursor-not-allowed"
            >
              Unavailable
            </span>
          )}
          {isOwn && mode === 'hub' && (
            <button
              type="button"
              onClick={() => handleDeleteOwnSound(sound)}
              title="Delete your sound"
              className="h-8 w-8 rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-jade))] hover:bg-[rgb(var(--bn-jade)/0.15)] flex items-center justify-center"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
    );
  }
  function renderPostCard(post: Post) {
    const authorUid = post.author_id || post.user_id || '';
    const author = profileMap[authorUid];
    const postCommunity = post.community_id ? communityMap[post.community_id] : null;
    const attachedSound = post.sound_id ? soundMap[post.sound_id] : null;
    const soundCreator = attachedSound ? profileMap[attachedSound.creator_id] : null;
    const postLikesList = likes.filter((l) => l.post_id === post.id);
    const isLiked = Boolean(userId && postLikesList.some((l) => l.user_id === userId));
    const postCommentsList = comments.filter((c) => c.post_id === post.id);
    const isSaved = Boolean(
      userId && savedPosts.some((s) => s.post_id === post.id && s.user_id === userId)
    );
    const postSavesCount = savedPosts.filter((s) => s.post_id === post.id).length;
    const isReposted = repostedIds.includes(post.id);
    const isFollowingAuthor = followingIds.has(authorUid);
    const authorOnline = canSeeOnlineStatus(authorUid);
    const bodyText = post.body || post.content || '';
    const subtitleContext = postCommunity?.name || post.tag || 'BlipNuvia';
    const galleryImages =
      post.media_urls && post.media_urls.length > 0
        ? post.media_urls
        : post.media_url
        ? [post.media_url]
        : [];
    return (
      <article
        key={post.id}
        className="relative isolate block w-full min-w-0 max-w-full space-y-3 overflow-hidden rounded-[22px] border border-[rgb(var(--bn-jade)/0.3)] bg-[linear-gradient(150deg,rgb(var(--bn-bg)/0.96),rgb(var(--bn-bg)/0.94))] p-3 shadow-[0_10px_30px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.045)] backdrop-blur-xl sm:space-y-3.5 sm:p-4"
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => openAvatarQuickActions(authorUid)}
                className="block rounded-full focus:outline-none"
              >
                {author?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={author.avatar_url}
                    alt={author.full_name || 'Member'}
                    className="h-11 w-11 rounded-full object-cover border border-[rgb(var(--bn-jade)/0.5)] ring-2 ring-[rgb(var(--bn-jade)/0.12)] shadow-[0_0_14px_rgb(var(--bn-jade)/0.1)]"
                  />
                ) : (
                  <div className="h-11 w-11 rounded-full bg-gradient-to-br from-[rgb(var(--bn-soft))] to-[rgb(var(--bn-bg))] text-[rgb(var(--bn-text))] text-sm font-extrabold flex items-center justify-center border border-[rgb(var(--bn-jade)/0.4)]">
                    {getInitials(author?.full_name, author?.handle)}
                  </div>
                )}
              </button>
              {authorOnline && (
                <span className="absolute top-0 right-0">
                  <BlipNuviaOnlineDot size="sm" />
                </span>
              )}
              {authorUid && authorUid !== userId && (
                <button
                  type="button"
                  onClick={() => handleToggleFollow(authorUid)}
                  title={isFollowingAuthor ? 'Following' : 'Follow creator'}
                  aria-label={isFollowingAuthor ? 'Following' : 'Follow creator'}
                  className={`absolute -bottom-1 left-1/2 -translate-x-1/2 h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-extrabold border border-[rgb(var(--bn-bg))] transition ${
                    isFollowingAuthor
                      ? 'bg-[rgb(var(--bn-soft))] text-[rgb(var(--bn-jade))]'
                      : 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] shadow-[0_0_8px_rgb(var(--bn-jade)/0.6)]'
                  }`}
                >
                  {isFollowingAuthor ? <Check size={11} strokeWidth={3} /> : <Plus size={11} strokeWidth={3} />}
                </button>
              )}
            </div>
            <div className={galleryImages.length > 0 ? 'hidden' : 'min-w-0'}>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => openUserProfile(authorUid)}
                  className="max-w-[42vw] sm:max-w-none text-[14px] font-bold text-[rgb(var(--bn-text))] hover:underline truncate"
                >
                  {author?.full_name || 'BlipNuvia Member'}
                </button>
                {author?.is_verified && <BlipNuviaVerifiedBadge size={15} />}
                {author?.handle && (
                  <span className="text-xs text-[rgb(var(--bn-muted))] truncate">@{author.handle}</span>
                )}
                {author?.profile_type && author.profile_type !== 'Personal' && (
                  <span className="px-2 py-0.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] text-[10px] font-bold border border-[rgb(var(--bn-jade)/0.3)]">
                    {author.profile_type}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[rgb(var(--bn-muted))] flex items-center gap-1.5 flex-wrap leading-tight">
                <span>{formatTimeAgo(post.created_at)}</span>
                <span>·</span>
                {postCommunity ? (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      openCommunityDetail(postCommunity.id);
                    }}
                    className="font-semibold text-[rgb(var(--bn-jade))] hover:underline cursor-pointer"
                  >
                    {postCommunity.name}
                  </span>
                ) : (
                  <span className="text-[rgb(var(--bn-muted))]">{subtitleContext}</span>
                )}
                {post.visibility === 'followers' && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-[rgb(var(--bn-muted))]">
                    · <Users size={10} /> Followers
                  </span>
                )}
                {post.visibility === 'private' && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-[rgb(var(--bn-muted))]">
                    · <Lock size={10} /> Only Me
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 relative shrink-0">
            {authorUid && authorUid !== userId && (
              <button
                type="button"
                onClick={() => handleToggleFollow(authorUid)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  isFollowingAuthor
                    ? 'bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))] border border-[rgb(var(--bn-line))]'
                    : 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] shadow-[0_0_12px_rgb(var(--bn-jade)/0.35)]'
                }`}
              >
                {isFollowingAuthor ? 'Following' : 'Follow'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpenMenuPostId(openMenuPostId === post.id ? null : post.id)}
              aria-label="More options"
              className="h-8 w-8 rounded-full hover:bg-[rgb(var(--bn-text)/0.1)] flex items-center justify-center text-[rgb(var(--bn-text))] font-extrabold tracking-widest"
            >
              •••
            </button>
            {openMenuPostId === post.id && (
              <div className="absolute right-0 top-9 w-48 rounded-2xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] shadow-2xl py-1.5 z-20 text-xs font-semibold text-[rgb(var(--bn-text))]">
                <button
                  type="button"
                  onClick={() => handleToggleSave(post.id)}
                  className="w-full text-left px-3.5 py-2 hover:bg-[rgb(var(--bn-text)/0.1)]"
                >
                  {isSaved ? 'Remove Saved' : 'Save Post'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleToggleRepost(post.id);
                    setOpenMenuPostId(null);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-[rgb(var(--bn-text)/0.1)]"
                >
                  {isReposted ? 'Undo Repost' : 'Repost'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleSharePost(post);
                    setOpenMenuPostId(null);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-[rgb(var(--bn-text)/0.1)]"
                >
                  Share Post
                </button>
                {authorUid && authorUid !== userId && (
                  <button
                    type="button"
                    onClick={() => {
                      handleToggleFollow(authorUid);
                      setOpenMenuPostId(null);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[rgb(var(--bn-text)/0.1)]"
                  >
                    {isFollowingAuthor ? 'Unfollow' : 'Follow'}
                  </button>
                )}
                {authorUid === userId && (
                  <button
                    type="button"
                    onClick={() => handleDeletePost(post.id)}
                    className="w-full text-left px-3.5 py-2 text-[rgb(var(--bn-jade))] hover:bg-[rgb(var(--bn-text)/0.1)]"
                  >
                    Delete Post
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
        {galleryImages.length === 0 && post.title && !/^(video post|image post|photo post)$/i.test(post.title.trim()) && (
          <h3 className="text-[15px] font-bold text-[rgb(var(--bn-text))] leading-snug">{post.title}</h3>
        )}
        {galleryImages.length === 0 && bodyText && (
          <p className="text-[14px] sm:text-[15px] font-medium text-[rgb(var(--bn-text)/0.95)] whitespace-pre-line leading-[1.55] break-words tracking-[0.005em]">
            {renderRichCaption(
              bodyText,
              (tag) => {
                setSearchQuery(tag);
                setScreen('discover');
              },
              (handle) => {
                const targetProf = handleToProfileMap[handle.toLowerCase()];
                if (targetProf) openUserProfile(targetProf.id);
              }
            )}
          </p>
        )}
        {/* SOUND ATTRIBUTION PILL WHEN POST HAS AN ATTACHED SOUND */}
        {attachedSound && (
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] px-3 py-2">
            <button
              type="button"
              onClick={() => setActiveSoundDetail(attachedSound)}
              className="flex items-center gap-2 min-w-0 text-left"
            >
              <span className="h-7 w-7 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] flex items-center justify-center shrink-0">
                <Music size={13} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[rgb(var(--bn-text))] truncate">
                  {attachedSound.title}
                </p>
                <p className="text-[10px] text-[rgb(var(--bn-text))] truncate">
                  Original sound ·{' '}
                  {attachedSound.artist_name ||
                    soundCreator?.full_name ||
                    soundCreator?.handle ||
                    'BlipNuvia Creator'}
                </p>
              </div>
            </button>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleTogglePlaySound(attachedSound)}
                className="h-7 w-7 rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))] flex items-center justify-center hover:border-[rgb(var(--bn-jade))]"
                title="Preview sound"
              >
                {playingSoundId === attachedSound.id ? <Pause size={12} /> : <Play size={12} />}
              </button>
              {canUseSoundInCreation(attachedSound).allowed && (
                <button
                  type="button"
                  onClick={() => handleSelectSoundForVideo(attachedSound)}
                  className="px-2.5 py-1 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] border border-[rgb(var(--bn-jade)/0.3)] text-[10px] font-bold"
                >
                  Use Sound
                </button>
              )}
            </div>
          </div>
        )}
        {galleryImages.length > 0 && (
          <div
            className={`relative w-full min-w-0 max-w-full rounded-[28px] min-h-[380px] content-center bg-black border border-[rgb(var(--bn-jade)/0.3)] bg-[rgb(var(--bn-bg))] shadow-[0_0_18px_rgb(var(--bn-jade)/0.06)] overflow-hidden ${
              galleryImages.length > 1 ? 'grid grid-cols-2 gap-1' : ''
            }`}
          >
            {post.type === 'video' ? (
              <video
                src={galleryImages[0]}
                controls
                playsInline
                className="block h-auto max-h-[min(72vh,760px)] w-full max-w-full object-contain object-center bg-black"
              />
            ) : (
              galleryImages.map((imgUrl, idx) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${post.id}-media-${idx}`}
                  src={imgUrl}
                  alt={post.title || 'BlipNuvia post'}
                  className="block h-auto max-h-[min(72vh,760px)] w-full max-w-full object-contain object-center bg-black"
                />
              ))
            )}
            <div className={`pointer-events-none absolute inset-x-0 z-10 bg-gradient-to-t from-black/80 to-transparent p-4 pr-20 pt-16 text-white ${post.type === 'video' ? 'bottom-14' : 'bottom-0'}`}>
              <button type="button" onClick={() => openUserProfile(authorUid)} className="pointer-events-auto flex items-center gap-1.5 text-sm font-bold">
                {author?.full_name || 'BlipNuvia Member'}
                {author?.is_verified && <BlipNuviaVerifiedBadge size={14} />}
              </button>
              <p className="text-[11px] opacity-80">
                {formatTimeAgo(post.created_at)}
                {postCommunity && <button type="button" onClick={() => openCommunityDetail(postCommunity.id)} className="pointer-events-auto ml-1.5 font-semibold">· {postCommunity.name}</button>}
                {post.visibility === 'followers' && ' · Followers'}
                {post.visibility === 'private' && ' · Only Me'}
              </p>
              {post.title && !/^(video post|image post|photo post)$/i.test(post.title.trim()) && <h3 className="text-sm font-bold">{post.title}</h3>}
              {bodyText && (
                <p className="pointer-events-auto mt-1 max-h-20 overflow-y-auto whitespace-pre-line break-words text-[13px] leading-snug">
                  {renderRichCaption(
                    bodyText,
                    (tag) => { setSearchQuery(tag); setScreen('discover'); },
                    (handle) => { const p = handleToProfileMap[handle.toLowerCase()]; if (p) openUserProfile(p.id); }
                  )}
                </p>
              )}
            </div>
            <div className={`absolute right-0 top-3 z-20 flex items-start transition-transform duration-300 motion-reduce:transition-none ${postDrawerOpen ? 'translate-x-0' : 'translate-x-16'}`}>
              <button type="button" aria-label={postDrawerOpen ? 'Hide actions' : 'Show actions'} aria-expanded={postDrawerOpen} onClick={togglePostDrawer} className="mt-24 flex h-14 w-6 items-center justify-center rounded-l-xl bg-black/40 backdrop-blur-xl">
                <span className="h-8 w-1 rounded-full bg-white/70" />
              </button>
              <div className={`flex w-16 flex-col items-center gap-2 rounded-l-[26px] border border-white/15 bg-black/40 py-3 text-[11px] font-semibold text-white backdrop-blur-xl ${postDrawerOpen ? '' : 'invisible'}`}>
                <button type="button" aria-label="Like" aria-pressed={isLiked} onClick={() => handleToggleLike(post.id)} className="flex flex-col items-center gap-0.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10"><Heart size={18} className={isLiked ? 'fill-[#3FBF8F] text-[#3FBF8F]' : ''} /></span>
                  {postLikesList.length}
                </button>
                <button type="button" aria-label="Comment" onClick={() => setOpenCommentsPostId(openCommentsPostId === post.id ? null : post.id)} className="flex flex-col items-center gap-0.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10"><MessageCircle size={18} /></span>
                  {postCommentsList.length}
                </button>
                <button type="button" aria-label="Save" aria-pressed={isSaved} onClick={() => handleToggleSave(post.id)} className="flex flex-col items-center gap-0.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10"><Bookmark size={18} className={isSaved ? 'fill-[#3FBF8F] text-[#3FBF8F]' : ''} /></span>
                  {postSavesCount}
                </button>
                <button type="button" aria-label="Repost" aria-pressed={isReposted} onClick={() => handleToggleRepost(post.id)} className="flex flex-col items-center gap-0.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10"><Repeat2 size={18} className={isReposted ? 'text-[#3FBF8F]' : ''} /></span>
                </button>
                <button type="button" aria-label="Share" onClick={() => handleSharePost(post)} className="flex flex-col items-center gap-0.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10"><Share2 size={17} /></span>
                </button>
              </div>
            </div>
          </div>
        )}
        {galleryImages.length === 0 && (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-1 gap-y-1 border-t border-[rgb(var(--bn-jade)/0.14)] pt-2.5 text-xs font-semibold text-[rgb(var(--bn-text))] sm:gap-2">
          <button
            type="button"
            onClick={() => handleToggleLike(post.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full transition ${
              isLiked
                ? 'bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))]'
                : 'hover:bg-[rgb(var(--bn-text)/0.05)] hover:text-[rgb(var(--bn-text))]'
            }`}
          >
            <Heart size={16} className={isLiked ? 'fill-[rgb(var(--bn-jade))] text-[rgb(var(--bn-jade))]' : ''} />
            <span>{postLikesList.length}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setOpenCommentsPostId(openCommentsPostId === post.id ? null : post.id)
            }
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-[rgb(var(--bn-text)/0.05)] hover:text-[rgb(var(--bn-text))] transition"
          >
            <MessageCircle size={16} />
            <span>{postCommentsList.length}</span>
          </button>
          <button
            type="button"
            onClick={() => handleToggleSave(post.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full transition ${
              isSaved
                ? 'bg-[rgb(var(--bn-jade)/0.2)] text-[rgb(var(--bn-jade))]'
                : 'hover:bg-[rgb(var(--bn-text)/0.05)] hover:text-[rgb(var(--bn-text))]'
            }`}
          >
            <Bookmark size={16} className={isSaved ? 'fill-[rgb(var(--bn-jade))] text-[rgb(var(--bn-jade))]' : ''} />
            <span>{postSavesCount}</span>
          </button>
          <button
            type="button"
            onClick={() => handleToggleRepost(post.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full transition ${
              isReposted
                ? 'bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))]'
                : 'hover:bg-[rgb(var(--bn-text)/0.05)] hover:text-[rgb(var(--bn-text))]'
            }`}
          >
            <Repeat2 size={16} />
            <span className="hidden sm:inline">{isReposted ? 'Reposted' : 'Repost'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleSharePost(post)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-[rgb(var(--bn-text)/0.05)] hover:text-[rgb(var(--bn-text))] transition"
          >
            <Share2 size={15} />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
        )}
        {openCommentsPostId === post.id && (
          <div className="pt-3 border-t border-[rgb(var(--bn-line))] space-y-2.5">
            {postCommentsList.length === 0 ? (
              <p className="text-xs text-[rgb(var(--bn-muted))]">No comments yet.</p>
            ) : (
              <div className="space-y-2">
                {postCommentsList.map((c) => {
                  const cAuthor = profileMap[c.author_id];
                  return (
                    <div
                      key={c.id}
                      className={`rounded-2xl bg-[rgb(var(--bn-bg))] border border-[rgb(var(--bn-line))] px-3.5 py-2 text-xs ${
                        c.parent_id ? 'ml-5 border-l-2 border-l-[rgb(var(--bn-jade))]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-1 flex-wrap">
                          <button
                            type="button"
                            onClick={() => openUserProfile(c.author_id)}
                            className="font-extrabold text-[rgb(var(--bn-text))] hover:underline inline-flex items-center gap-1"
                          >
                            <span>{cAuthor?.full_name || cAuthor?.handle || 'Member'}</span>
                            {cAuthor?.is_verified && <BlipNuviaVerifiedBadge size={12} />}
                            <span>:</span>
                          </button>
                          <span className="text-[rgb(var(--bn-text))]">{c.body}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingToCommentId(c.id);
                            setCommentText(`@${cAuthor?.handle || 'member'} `);
                          }}
                          className="text-[11px] font-bold text-[rgb(var(--bn-jade))] shrink-0"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {replyingToCommentId && (
              <div className="flex items-center justify-between text-[11px] text-[rgb(var(--bn-jade))] px-1">
                <span>Replying to comment #{replyingToCommentId}</span>
                <button
                  type="button"
                  onClick={() => {
                    setReplyingToCommentId(null);
                    setCommentText('');
                  }}
                >
                  Cancel
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={replyingToCommentId ? 'Write a reply...' : 'Add a comment...'}
                className="flex-1 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))] placeholder:text-[rgb(var(--bn-muted))] focus:outline-none focus:border-[rgb(var(--bn-jade))]"
              />
              <button
                type="button"
                onClick={() => handleAddComment(post.id, replyingToCommentId)}
                className="px-3.5 py-2 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold"
              >
                Send
              </button>
            </div>
          </div>
        )}
      </article>
    );
  }
  const activeFilterCss =
    VIDEO_FILTERS.find((f) => f.id === filterId)?.cssFilter || 'none';
  const activeSelectedSound = selectedSoundId ? soundMap[selectedSoundId] || null : null;
  return (
    <div className="flex h-[100dvh] min-h-0 w-full min-w-0 max-w-[100vw] flex-col overflow-hidden relative isolate text-[rgb(var(--bn-text))]">
      <LivingBackground />
      <GifPicker
        open={showGifPicker}
        onSelect={(
          url: string,
          type: 'gifs' | 'stickers' | 'custom',
          meta?: { stickerType?: string; text?: string; audioUrl?: string | null }
        ) => {
          setSelectedGifUrl(url);
          setSelectedGifType(type === 'custom' ? 'stickers' : type);
          setPlacedStickers((current) => [
            ...current,
            {
              id: crypto.randomUUID(),
              url,
              kind: meta?.stickerType === 'live' ? 'video' : 'image',
              text: meta?.text,
              audioUrl: meta?.audioUrl ?? undefined,
              x: 50,
              y: 50,
              scale: 1,
              rotation: 0,
            },
          ]);
          setShowGifPicker(false);
        }}
        onClose={() => setShowGifPicker(false)}
        onOpenCreator={() => setShowCreator(true)}
        refreshKey={refreshStickersKey}
      />
      <StickerCreator
        open={showCreator}
        onClose={() => setShowCreator(false)}
        onCreated={() => setRefreshStickersKey((k) => k + 1)}
      />
      {shareToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] px-4 py-2 text-xs font-bold shadow-[0_0_20px_rgb(var(--bn-jade)/0.45)]">
          {shareToast}
        </div>
      )}
      {/* HOME BRAND HEADER — dedicated screens own their own headers */}
      {screen === 'home' && <header className="relative z-40 w-full max-w-[100vw] shrink-0 overflow-x-clip border-b border-[rgb(var(--bn-jade)/0.2)] bg-[rgb(var(--bn-bg)/0.94)] pt-[env(safe-area-inset-top)] shadow-[0_8px_28px_rgba(0,0,0,0.28)] backdrop-blur-2xl">
        <div className="mx-auto flex w-full max-w-4xl min-w-0 items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5">
          <button
            type="button"
            onClick={() => {
              setScreen('home');
              setHomeTab('For You');
              setSelectedCommunityId(null);
            }}
            className="min-w-0 text-left focus:outline-none"
          >
            <span className="text-lg font-extrabold tracking-tight text-[rgb(var(--bn-text))]">Blipnuvia</span>
          </button>
          <div className="relative flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setScreen('ai')}
              aria-label="Open BlipNuvia AI"
              className="h-10 px-3 rounded-full text-sm font-bold flex items-center justify-center gap-1.5 leading-none transition bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]"
            >
              <Sparkles size={16} />
              <span>AI</span>
            </button>
            <button
              type="button"
              onClick={() => setScreen('notifications')}
              aria-label="Open notifications"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[rgb(var(--bn-jade)/0.35)] bg-[rgb(var(--bn-bg)/0.78)] text-[rgb(var(--bn-text))] transition hover:border-[rgb(var(--bn-jade))] hover:text-[rgb(var(--bn-jade))]"
            >
              <Bell size={19} />
            </button>
            <button
              type="button"
              onClick={() => setShowTopMoreMenu((open) => !open)}
              aria-label="More options"
              aria-expanded={showTopMoreMenu}
              className="flex h-10 w-10 shrink-0 rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] items-center justify-center text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]"
            >
              <MoreVertical size={20} />
            </button>
            {showTopMoreMenu && (
              <div className="absolute right-0 top-12 z-50 w-60 rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-2 shadow-[0_12px_36px_rgba(0,0,0,0.75)]">
                <button type="button" onClick={() => { setScreen('trails'); setShowTopMoreMenu(false); }} className="w-full rounded-xl px-4 py-3 text-left text-base font-semibold text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.1)]">
                  🧭 BlipNuvia Trail
                </button>
                <button type="button" onClick={() => { setScreen('sounds'); setShowTopMoreMenu(false); }} className="w-full rounded-xl px-4 py-3 text-left text-base font-semibold text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.1)]">
                  🎵 BlipNuvia Sound
                </button>
                <button type="button" onClick={() => { setScreen('settings'); setShowTopMoreMenu(false); }} className="w-full rounded-xl px-4 py-3 text-left text-base font-semibold text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.1)]">
                  <span className="inline-flex items-center gap-3"><SettingsIcon size={18} /> Settings</span>
                </button>
                <div className="my-1 border-t border-[rgb(var(--bn-line))]" />
                {userId ? (
                  <button type="button" onClick={() => { setShowTopMoreMenu(false); void handleSignOut(); }} className="w-full rounded-xl px-4 py-3 text-left text-base font-semibold text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.1)]">
                    <span className="inline-flex items-center gap-3"><LogOut size={18} /> Sign Out / Logout</span>
                  </button>
                ) : (
                  <button type="button" onClick={() => { setShowTopMoreMenu(false); setAuthMode('signin'); setShowAuthModal(true); }} className="w-full rounded-xl px-4 py-3 text-left text-base font-semibold text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.1)]">
                    Sign In
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>}
      {/* Bottom navigation is the sole primary tab navigation. */}
      {/* MAIN CONTAINER */}
      <div className={`mx-auto grid min-h-0 w-full min-w-0 max-w-[100vw] flex-1 grid-cols-1 overflow-hidden ${screen === 'home' ? 'max-w-4xl px-3 pt-2 md:grid-cols-1 md:px-4 md:pb-6' : screen === 'profile' || screen === 'public_profile' || screen === 'inbox' || screen === 'discover' || screen === 'search' ? `max-w-none px-0 pt-0 gap-0 md:grid-cols-1 md:pb-0 ${screen === 'inbox' ? 'pb-[calc(6rem+env(safe-area-inset-bottom))]' : ''}` : 'max-w-4xl px-3 sm:px-4 pt-0 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-0 md:grid-cols-12 gap-4 sm:gap-6'}`}>
        {/* Desktop Navigation Rail */}
        <aside className={`${screen === 'home' || screen === 'profile' || screen === 'public_profile' || screen === 'inbox' || screen === 'discover' || screen === 'search' ? 'hidden' : 'hidden md:flex md:col-span-3 flex-col gap-1.5 sticky top-20 self-start'}`}>
          {(
            [
              { id: 'home', label: 'Home', icon: '🏠' },
              { id: 'discover', label: 'Discover', icon: '🧭' },
              { id: 'sounds', label: 'BlipNuvia Sounds', icon: '🎵' },
              { id: 'trails', label: 'BlipNuvia Trails', icon: '🧭' },
              { id: 'library', label: 'BlipNuvia Library', icon: '📚' },
              { id: 'opportunities', label: 'Opportunities', icon: '🚀' },
              { id: 'editor', label: 'Create & Video Editor', icon: '🎬' },
              { id: 'ai', label: 'BLIPNUVIA AI', icon: '🤖' },
              { id: 'inbox', label: 'Inbox', icon: '💬' },
              { id: 'notifications', label: 'Notifications', icon: '🔔' },
              { id: 'studio', label: 'Creator Studio', icon: '📊' },
              { id: 'monetisation', label: 'Monetisation', icon: '💎' },
              { id: 'wallet', label: 'Creator Wallet', icon: '👛' },
              { id: 'profile', label: 'Profile', icon: '👤' },
              { id: 'settings', label: 'Settings', icon: '⚙️' },
            ] as { id: Screen; label: string; icon: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScreen(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold transition ${
                screen === item.id
                  ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] shadow-[0_0_16px_rgb(var(--bn-jade)/0.32)]'
                  : 'bg-[rgb(var(--bn-card))] hover:bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))] hover:text-[rgb(var(--bn-text))] border border-[rgb(var(--bn-line))]'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </aside>
        {/* PRIMARY SCREEN AREA */}
        <main
          className={`flex min-h-0 min-w-0 w-full flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${screen === 'home' ? 'md:col-span-1 gap-0 pb-2' : screen === 'profile' || screen === 'public_profile' || screen === 'inbox' || screen === 'discover' || screen === 'search' ? `md:col-span-1 space-y-0 ${screen === 'discover' || screen === 'search' ? 'pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-0' : ''}` : 'md:col-span-9 space-y-5'}`}
        >
          {/* SCREEN 1: HOME */}
          {screen === 'home' && (
            <>
              <div className="relative z-10 mb-3 w-full rounded-full border border-[rgb(var(--bn-jade)/0.3)] bg-[rgb(var(--bn-bg)/0.82)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_8px_24px_rgba(0,0,0,0.22)] backdrop-blur-2xl">
                <div
                  data-top-tabs="home"
                  onTouchStart={handleHomeTabTouchStart}
                  onTouchEnd={handleHomeTabTouchEnd}
                  onTouchCancel={() => { topTabTouchStart.current = null; }}
                  aria-label="Home feed tabs. Swipe left or right to change tabs."
                  className="flex min-h-[48px] w-full touch-pan-x items-center justify-between gap-3 overflow-x-auto overscroll-x-contain px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-around sm:gap-5"
                >
                  {(['For You', 'Following', 'Explore', 'Communities'] as HomeTab[]).map((tab) => {
                    const active = homeTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => {
                          setHomeTab(tab);
                          if (tab !== 'Communities') {
                            setSelectedCommunityId(null);
                          }
                        }}
                        className={`relative shrink-0 py-3 text-[12px] sm:text-sm font-bold transition-colors ${
                          active ? 'text-[rgb(var(--bn-text))]' : 'text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-text))]'
                        }`}
                      >
                        {tab}
                        {active && (
                          <span className="absolute bottom-0 left-1/2 h-[3px] w-2/3 -translate-x-1/2 rounded-full bg-[rgb(var(--bn-jade))] shadow-[0_0_10px_rgb(var(--bn-jade)/0.65)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              {/* Grouped Stories Tray */}
              <section className="stories-tray relative z-0 mb-3 block w-full min-w-0 shrink-0 border-b border-[rgb(var(--bn-jade)/0.2)] bg-gradient-to-b from-[rgb(var(--bn-soft)/0.3)] to-transparent pb-3 pt-1">
                <div data-no-main-swipe className="flex w-full min-w-0 max-w-full items-start gap-3 overflow-x-auto overscroll-x-contain px-1 pb-2 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      const ownGroup = activeStoryGroups.find((group) => group.authorId === userId);
                      if (ownGroup?.stories.length) setActiveStory(ownGroup.stories[0]);
                      else setPublishingMenuOpen(true);
                    }}
                    className="flex min-w-[68px] shrink-0 flex-col items-center gap-1.5"
                  >
                    <div className="relative">
                      <div className={liveHostIds.has(userId || '') ? 'live-ring-active' : activeStoryAuthorIds.has(userId || '') ? 'story-ring-active' : 'h-16 w-16 rounded-full border-2 border-dashed border-[rgb(var(--bn-jade))] bg-[rgb(var(--bn-card))] flex items-center justify-center text-[rgb(var(--bn-jade))] text-2xl font-bold'}>
                        <div className="story-ring-inner h-14 w-14 overflow-hidden rounded-full bg-[rgb(var(--bn-card))] flex items-center justify-center">
                          {profileMap[userId || '']?.avatar_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={profileMap[userId || '']!.avatar_url!} alt="Your Story" className="h-full w-full object-cover" />
                          ) : <span className="text-[rgb(var(--bn-jade))] text-2xl font-bold">+</span>}
                        </div>
                      </div>
                      {liveHostIds.has(userId || '') ? (
                        <span className="live-badge-pill absolute -bottom-1 left-1/2 -translate-x-1/2">LIVE</span>
                      ) : (
                        <span
                          role="button"
                          tabIndex={0}
                          aria-label="Create a story, post, reel, or live broadcast"
                          onClick={(event) => {
                            event.stopPropagation();
                            setPublishingMenuOpen(true);
                          }}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              event.stopPropagation();
                              setPublishingMenuOpen(true);
                            }
                          }}
                          className="absolute bottom-0 right-0 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border-2 border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-jade))] text-xs font-bold text-[rgb(var(--bn-on-jade))] shadow-[0_0_10px_rgb(var(--bn-jade)/0.35)]"
                        >+</span>
                      )}
                    </div>
                    <span className="max-w-[68px] truncate text-[11px]">Your Story</span>
                  </button>
                  {activeStoryGroups.filter((group) => group.authorId !== userId).sort((x, y) => Number(x.stories.every((st) => seenStoryIds.includes(String(st.id)))) - Number(y.stories.every((st) => seenStoryIds.includes(String(st.id))))).slice(0, storiesExpanded ? undefined : 4).map((group, index) => {
                    const latestStory = group.stories[group.stories.length - 1];
                    const isLive = liveHostIds.has(group.authorId);
                    const label = group.profile?.handle
                      ? `@${group.profile.handle}`
                      : group.profile?.full_name?.split(' ')[0] || 'User';
                    return (
                      <button
                        key={group.authorId}
                        type="button"
                        onClick={() => {
                          const firstUnexpired = group.stories.find((story) => isStoryWithin24Hours(story));
                          if (firstUnexpired) setActiveStory(firstUnexpired);
                        }}
                        className={storiesExpanded ? "flex max-w-[74px] min-w-[68px] shrink-0 flex-col items-center gap-1.5" : `relative flex shrink-0 flex-col items-center ${index > 0 ? '-ml-7' : ''}`}
                      >
                        <div className="relative">
                          <div className={isLive ? 'live-ring-active' : group.stories.every((st) => seenStoryIds.includes(String(st.id))) ? 'story-ring-seen' : 'story-ring-active'}>
                            <div className="story-ring-inner h-14 w-14 overflow-hidden rounded-full bg-[rgb(var(--bn-card))] flex items-center justify-center text-sm font-extrabold text-[rgb(var(--bn-text))]">
                              {group.profile?.avatar_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={group.profile.avatar_url} alt={label} className="h-full w-full object-cover" />
                              ) : latestStory?.media_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={latestStory.media_url} alt={label} className="h-full w-full object-cover" />
                              ) : getInitials(group.profile?.full_name, group.profile?.handle)}
                            </div>
                          </div>
                          {isLive && <span className="live-badge-pill absolute -bottom-1 left-1/2 -translate-x-1/2">LIVE</span>}
                        </div>
                        {storiesExpanded && <span className="w-full truncate text-center text-[11px] font-medium tracking-wide text-[rgb(var(--bn-text))]">{label}</span>}
                      </button>
                    );
                  })}
                  {activeStoryGroups.filter((group) => group.authorId !== userId).length > 4 && (
                    <button type="button" aria-expanded={storiesExpanded} aria-label={storiesExpanded ? 'Collapse stories' : 'Show all stories'} onClick={() => setStoriesExpanded((open) => !open)} className={`relative flex h-[61px] w-[61px] shrink-0 items-center justify-center rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] text-sm font-bold text-[rgb(var(--bn-text))] ${storiesExpanded ? '' : '-ml-7'}`}>
                      {storiesExpanded ? '−' : `+${activeStoryGroups.filter((group) => group.authorId !== userId).length - 4}`}
                    </button>
                  )}
                </div>
              </section>
              {/* Communities Drawer when Communities Tab is Selected */}
              {homeTab === 'Communities' && (
                <section className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2.5">
                    <div>
                      <h2 className="text-lg font-bold text-[rgb(var(--bn-text))] tracking-tight">Communities</h2>
                      <p className="text-xs text-[rgb(var(--bn-text))]">
                        Join communities, view discussions, or start a new one.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!userId) setShowAuthModal(true);
                        else setShowCommunityModal(true);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold"
                    >
                      + New Community
                    </button>
                  </div>
                  {visibleCommunities.length === 0 ? (
                    <p className="text-xs text-[rgb(var(--bn-muted))] py-1">
                      No communities yet. Create the first community on BLIPNUVIA.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {visibleCommunities.map((comm) => {
                        const isJoined = joinedCommunityIds.has(comm.id);
                        const count = communityMembers.filter(
                          (m) => m.community_id === comm.id
                        ).length;
                        const isSelected = selectedCommunityId === comm.id;
                        return (
                          <div
                            key={comm.id}
                            className={`rounded-2xl p-3.5 bg-[rgb(var(--bn-bg))] border transition ${
                              isSelected ? 'border-[rgb(var(--bn-jade))]' : 'border-[rgb(var(--bn-line))]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2.5">
                              <button
                                type="button"
                                onClick={() => openCommunityDetail(comm.id)}
                                className="text-left"
                              >
                                <p className="text-sm font-bold text-[rgb(var(--bn-text))] hover:underline">
                                  {comm.name}
                                </p>
                                <p className="text-[11px] text-[rgb(var(--bn-muted))]">
                                  {comm.category} · {count} {count === 1 ? 'member' : 'members'}
                                </p>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleJoinCommunity(comm.id)}
                                className={`px-3 py-1 rounded-full text-xs font-bold ${
                                  isJoined
                                    ? 'bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] border border-[rgb(var(--bn-jade)/0.3)]'
                                    : 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                                }`}
                              >
                                {isJoined ? 'Joined' : 'Join'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}
              {dbError && (
                <div className="rounded-2xl border border-[rgb(var(--bn-jade))] bg-[rgb(var(--bn-card))] p-4 text-xs text-[rgb(var(--bn-text))]">
                  <strong className="text-[rgb(var(--bn-jade))]">Database Notice:</strong> {dbError}
                </div>
              )}
              {/* Feed Cards */}
              {loadingData ? (
                <div className="w-full rounded-2xl p-5 bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-center text-base font-semibold text-[rgb(var(--bn-text))]">
                  Loading posts...
                </div>
              ) : filteredPosts.length === 0 ? (
                !userId ? (
                  <div className="w-full rounded-2xl p-5 bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-center space-y-2">
                    <p className="text-base font-semibold text-[rgb(var(--bn-text))]">No posts yet.</p>
                    <p className="text-sm text-[rgb(var(--bn-muted))] max-w-sm mx-auto">Sign in and tap + to publish the first real post.</p>
                  </div>
                ) : null
              ) : (
                <div className="flex w-full min-w-0 flex-col gap-4 pb-[calc(7.75rem+env(safe-area-inset-bottom))] md:gap-5">{filteredPosts.map((post) => renderPostCard(post))}</div>
              )}
            </>
          )}
          {/* BLIPNUVIA SOUNDS HUB SCREEN */}
          {screen === 'sounds' && (
            <div className="space-y-4">
              <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] text-[10px] font-extrabold uppercase border border-[rgb(var(--bn-jade)/0.3)]">
                      <Music size={11} />
                      <span>BlipNuvia Sounds</span>
                    </div>
                    <h2 className="mt-1 text-lg font-extrabold text-[rgb(var(--bn-text))]">
                      Original Audio & Voice Clips
                    </h2>
                    <p className="text-xs text-[rgb(var(--bn-text))]">
                      Browse creator audio, upload original tracks, or record voice clips for your videos.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        if (!userId) {
                          setShowAuthModal(true);
                          return;
                        }
                        handleResetVoiceClipRecorder();
                        setShowVoiceSoundModal(true);
                      }}
                      className="px-3.5 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-jade)/0.5)] text-[rgb(var(--bn-text))] text-xs font-bold inline-flex items-center gap-1.5 hover:border-[rgb(var(--bn-jade))]"
                    >
                      <Mic size={14} className="text-[rgb(var(--bn-jade))]" />
                      <span>Record Voice</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!userId) {
                          setShowAuthModal(true);
                          return;
                        }
                        setSoundUploadError('');
                        setShowSoundUploadModal(true);
                      }}
                      className="px-4 py-2 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold inline-flex items-center gap-1.5 shadow-[0_0_16px_rgb(var(--bn-jade)/0.38)]"
                    >
                      <Upload size={14} />
                      <span>Upload Sound</span>
                    </button>
                  </div>
                </div>
                {/* Search Sounds Input */}
                <div className="relative">
                  <input
                    type="text"
                    value={soundSearchQuery}
                    onChange={(e) => setSoundSearchQuery(e.target.value)}
                    placeholder="Search sounds by title, creator, or category..."
                    className="w-full rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] pl-9 pr-8 py-2 text-xs text-[rgb(var(--bn-text))] placeholder:text-[rgb(var(--bn-muted))] focus:outline-none focus:border-[rgb(var(--bn-jade))]"
                  />
                  <Search
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[rgb(var(--bn-muted))]"
                  />
                  {soundSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setSoundSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-text))]"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                {/* 7 Sounds Category Tabs */}
                <div data-no-main-swipe className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {(
                    [
                      'Recommended',
                      'Trending',
                      'Original',
                      'Voice Clips',
                      'Your Audio',
                      'Favorites',
                      'Recently Used',
                    ] as SoundTab[]
                  ).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setSoundTab(tab)}
                      className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                        soundTab === tab
                          ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                          : 'bg-[rgb(var(--bn-bg)/0.8)] text-[rgb(var(--bn-text))] border border-[rgb(var(--bn-line))] hover:text-[rgb(var(--bn-text))]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
              {/* Sounds List */}
              {loadingData ? (
                <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-8 text-center text-xs text-[rgb(var(--bn-text))]">
                  Loading BlipNuvia Sounds...
                </div>
              ) : filteredSoundsHubList.length === 0 ? (
                <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-8 text-center space-y-2">
                  <p className="text-sm font-extrabold text-[rgb(var(--bn-text))]">
                    No sounds in {soundTab} yet.
                  </p>
                  <p className="text-xs text-[rgb(var(--bn-muted))]">
                    {soundTab === 'Your Audio'
                      ? 'Upload an original audio file or record a voice clip to build your library.'
                      : soundTab === 'Favorites'
                      ? 'Tap the bookmark icon on any sound to save it here.'
                      : 'Be the first creator to upload original audio or record a voice clip.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredSoundsHubList.map((s) => renderSoundRow(s, 'hub'))}
                </div>
              )}
            </div>
          )}
          {/* SCREEN 2: UNIVERSAL DISCOVER & SEARCH */}
          {(screen === 'discover' || screen === 'search') && (
            <div className="flex justify-center gap-1 bg-[rgb(var(--bn-bg))] px-4 pt-[max(env(safe-area-inset-top),0.75rem)]">
              {(['explore', 'news'] as const).map((tab) => <button key={tab} type="button" aria-pressed={exploreTab === tab} onClick={() => setExploreTab(tab)} className={`rounded-full px-5 py-2 text-xs font-bold capitalize ${exploreTab === tab ? 'bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]' : 'text-[rgb(var(--bn-muted))]'}`}>{tab}</button>)}
            </div>
          )}
          {(screen === 'discover' || screen === 'search') && exploreTab === 'news' && (
            <div className="px-4 pt-3"><NewsHub userId={userId} onNotifications={() => setScreen('notifications')} notify={showToast} /></div>
          )}
          {(screen === 'discover' || screen === 'search') && exploreTab === 'explore' && (
            <div className="min-h-full w-full space-y-4 bg-[rgb(var(--bn-bg))] px-4">
              <div className="sticky top-0 z-20 -mx-4 flex items-center gap-3 border-b border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.95)] px-4 py-3 backdrop-blur-xl">
                <h1 className="shrink-0 text-lg font-extrabold text-[rgb(var(--bn-text))]">Explore</h1>
                <div className="relative min-w-0 flex-1">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[rgb(var(--bn-jade))]" />
                  <input ref={discoverSearchInputRef} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search people, posts, creators, communities..." className="w-full rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-soft))] py-2.5 pl-9 pr-3 text-xs text-[rgb(var(--bn-text))] outline-none focus:border-[rgb(var(--bn-jade))]" />
                </div>
              </div>
              <div data-no-main-swipe className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {(
                  [
                    'Top',
                    'People and Creators',
                    'Sounds',
                    'Posts',
                    'Videos',
                    'Photos',
                    'Topics',
                    'Communities',
                    'Businesses',
                  ] as SearchCategory[]
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSearchCategory(cat)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                      searchCategory === cat
                        ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                        : 'bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-text))] border border-[rgb(var(--bn-line))] hover:text-[rgb(var(--bn-text))]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {!searchQuery && searchCategory === 'Top' && (() => {
                const media = visiblePosts.filter((p) => p.media_url);
                const likeCount = (id: (typeof media)[number]['id']) => likes.filter((l) => l.post_id === id).length;
                const trending = [...media].sort((x, y) => likeCount(y.id) - likeCount(x.id)).slice(0, 6);
                const card = (post: (typeof media)[number], tall: boolean) => {
                  const uid = post.author_id || post.user_id || '';
                  const who = profileMap[uid];
                  return (
                    <button key={post.id} type="button" onClick={() => { if (post.type === 'video') { setFullScreenTab('For You'); setFullScreenVideoPostId(post.id); } else { setSearchQuery(post.tag ? `#${post.tag}` : who?.handle || who?.full_name || ''); setSearchCategory(post.tag ? 'Posts' : 'People and Creators'); } }} className={`relative block overflow-hidden rounded-[22px] bg-black text-left text-white ${tall ? 'h-60 w-36 shrink-0' : 'mb-2.5 min-h-32 w-full break-inside-avoid'}`}>
                      {post.type === 'video'
                        ? <video src={`${post.media_url}#t=0.1`} muted playsInline preload="metadata" className={tall ? 'h-full w-full object-cover' : 'block w-full'} />
                        : <img src={post.media_url || ''} alt={post.title || ''} loading="lazy" className={tall ? 'h-full w-full object-cover' : 'block w-full'} />}
                      {liveHostIds.has(uid) && <span className="live-badge-pill absolute left-2 top-2">LIVE</span>}
                      <span className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-black/80 to-transparent p-2.5 pt-8 text-[11px] font-bold">
                        {who?.avatar_url && <img src={who.avatar_url} alt="" className="h-6 w-6 shrink-0 rounded-full object-cover" />}
                        <span className="min-w-0 flex-1 truncate">{who?.full_name || who?.handle || 'Creator'}</span>
                        <Heart size={12} />{likeCount(post.id)}
                      </span>
                    </button>
                  );
                };
                return media.length === 0 ? null : (
                  <>
                    <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">Trending</h3>
                    <div data-no-main-swipe className="flex gap-2.5 overflow-x-auto [scrollbar-width:none]">{trending.map((p) => card(p, true))}</div>
                    <div className="columns-2 gap-2.5">{media.slice(0, 20).map((p) => card(p, false))}</div>
                  </>
                );
              })()}
              {/* Sounds Search Section */}
              {(searchCategory === 'Top' || searchCategory === 'Sounds') &&
                universalSearchResults.sounds.length > 0 && (
                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">
                        Sounds ({universalSearchResults.sounds.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => setScreen('sounds')}
                        className="text-xs font-bold text-[rgb(var(--bn-jade))]"
                      >
                        Open Sounds Hub →
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {universalSearchResults.sounds
                        .slice(0, searchCategory === 'Sounds' ? 20 : 3)
                        .map((s) => renderSoundRow(s, 'hub'))}
                    </div>
                  </section>
                )}
              {!searchQuery && searchCategory === 'Top' && (
                <div className="rounded-3xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] text-[10px] font-extrabold uppercase border border-[rgb(var(--bn-jade)/0.3)]">
                      BLIPNUVIA AI
                    </span>
                    <h2 className="text-lg font-extrabold text-[rgb(var(--bn-text))]">Ask, Create, Explore</h2>
                    <p className="text-xs text-[rgb(var(--bn-text))] max-w-md">
                      Interact with BLIPNUVIA AI using text, voice notes, photos, videos, or documents.
                    </p>
                    <button
                      type="button"
                      onClick={() => setScreen('ai')}
                      className="mt-1 px-4 py-2 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold"
                    >
                      Open BLIPNUVIA AI
                    </button>
                  </div>
                  <BlipNuviaAIRobot size="lg" />
                </div>
              )}
              {(searchCategory === 'Top' || searchCategory === 'People and Creators') && (
                <section className="space-y-3">
                  <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">
                    People and Creators ({universalSearchResults.profiles.length})
                  </h3>
                  {universalSearchResults.profiles.length === 0 ? (
                    <p className="text-xs text-[rgb(var(--bn-muted))]">No matching people or creators found.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {universalSearchResults.profiles.slice(0, 6).map((person) => {
                        const isFollowing = followingIds.has(person.id);
                        return (
                          <div
                            key={person.id}
                            className="rounded-2xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-3.5 flex items-center justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => openUserProfile(person.id)}
                              className="flex items-center gap-2.5 text-left min-w-0"
                            >
                              <div className="relative h-10 w-10 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-jade)/0.4)] text-[rgb(var(--bn-text))] text-xs font-extrabold flex items-center justify-center shrink-0">
                                {getInitials(person.full_name, person.handle)}
                                {canSeeOnlineStatus(person.id) && (
                                  <span className="absolute -bottom-0.5 -right-0.5">
                                    <BlipNuviaOnlineDot size="sm" />
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-[rgb(var(--bn-text))] truncate flex items-center gap-1">
                                  <span className="truncate">{person.full_name || 'Member'}</span>
                                  {person.is_verified && <BlipNuviaVerifiedBadge size={13} />}
                                </p>
                                <p className="text-[11px] text-[rgb(var(--bn-muted))] truncate">
                                  @{person.handle || 'user'} · {person.profile_type || 'Personal'}
                                </p>
                              </div>
                            </button>
                            {person.id !== userId && (
                              <button
                                type="button"
                                onClick={() => handleToggleFollow(person.id)}
                                className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                                  isFollowing
                                    ? 'bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))]'
                                    : 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                                }`}
                              >
                                {isFollowing ? 'Following' : 'Follow'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}
              {(searchCategory === 'Top' || searchCategory === 'Businesses') &&
                universalSearchResults.businesses.length > 0 && (
                  <section className="space-y-3">
                    <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">
                      Businesses ({universalSearchResults.businesses.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {universalSearchResults.businesses.map((biz) => (
                        <button
                          key={biz.id}
                          type="button"
                          onClick={() => openUserProfile(biz.id)}
                          className="rounded-2xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-3.5 text-left flex items-center gap-3 hover:border-[rgb(var(--bn-jade)/0.5)]"
                        >
                          <Building2 size={20} className="text-[rgb(var(--bn-jade))] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[rgb(var(--bn-text))] truncate flex items-center gap-1">
                              <span>{biz.full_name || biz.handle}</span>
                              {biz.is_verified && <BlipNuviaVerifiedBadge size={13} />}
                            </p>
                            <p className="text-xs text-[rgb(var(--bn-muted))] truncate">
                              {biz.bio || 'Business profile on BLIPNUVIA'}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}
              {debouncedSearchQuery.length >= 2 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))] flex items-center gap-1.5">
                      <Sparkles size={15} className="text-[rgb(var(--bn-jade))]" />
                      Live BlipNuvia Results for &ldquo;{debouncedSearchQuery}&rdquo;
                    </h3>
                    {liveSearchLoading && (
                      <span className="text-xs text-[rgb(var(--bn-text))] flex items-center gap-1">
                        <Loader2 size={13} className="animate-spin text-[rgb(var(--bn-jade))]" /> Searching...
                      </span>
                    )}
                  </div>
                  {liveSearchData?.summary && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-jade)/0.35)] p-4 text-xs text-[rgb(var(--bn-text))] leading-relaxed space-y-2.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[rgb(var(--bn-jade))]">
                        <Sparkles size={13} /> BLIPNUVIA AI Overview
                      </div>
                      <p className="text-[rgb(var(--bn-text))]">{liveSearchData.summary}</p>
                      {liveSearchData.relatedSearches.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {liveSearchData.relatedSearches.map((chip) => (
                            <button
                              key={chip}
                              type="button"
                              onClick={() => setSearchQuery(chip)}
                              className="px-2.5 py-1 rounded-full bg-[rgb(var(--bn-text)/0.1)] hover:bg-[rgb(var(--bn-jade)/0.25)] text-[11px] text-[rgb(var(--bn-text))] font-medium transition"
                            >
                              {chip}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {liveSearchData && liveSearchData.items.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {liveSearchData.items.filter((item) => item.is_adult_only !== true || (currentUserProfile?.is_adult === true && currentUserProfile.age_tier === 'adult')).map((item, idx) => (
                        <a
                          key={`${item.title}-${idx}`}
                          href={item.url || '#'}
                          target={item.url ? '_blank' : undefined}
                          rel="noopener noreferrer"
                          className="block rounded-2xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] hover:border-[rgb(var(--bn-jade)/0.5)] p-3.5 text-left transition space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2.5">
                            <span className="px-2 py-0.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] text-[10px] font-bold">
                              {item.category || 'Web'}
                            </span>
                            {item.source && (
                              <span className="text-[10px] text-[rgb(var(--bn-muted))] truncate">
                                {item.source}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-[rgb(var(--bn-text))] line-clamp-2">
                            {item.title}
                          </p>
                          <p className="text-xs text-[rgb(var(--bn-text))] line-clamp-2">
                            {item.snippet}
                          </p>
                        </a>
                      ))}
                    </div>
                  )}
                </section>
              )}
              {(searchCategory === 'Top' || searchCategory === 'Topics') && (
                <section className="space-y-3">
                  <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">
                    Topics, Events & Opportunities
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {universalSearchResults.topics.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => {
                          setSearchQuery(topic);
                          setHomeTab('For You');
                          setScreen('home');
                        }}
                        className="text-left p-3.5 rounded-2xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] hover:border-[rgb(var(--bn-jade))] transition"
                      >
                        <p className="text-sm font-bold text-[rgb(var(--bn-text))]">#{topic}</p>
                        <p className="text-[11px] text-[rgb(var(--bn-muted))]">Explore posts</p>
                      </button>
                    ))}
                  </div>
                </section>
              )}
              {(searchCategory === 'Top' || searchCategory === 'Communities') && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">
                      Communities ({universalSearchResults.communities.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        if (!userId) setShowAuthModal(true);
                        else setShowCommunityModal(true);
                      }}
                      className="text-xs font-bold text-[rgb(var(--bn-jade))]"
                    >
                      + Create Community
                    </button>
                  </div>
                  {universalSearchResults.communities.length === 0 ? (
                    <div className="rounded-2xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-4 text-xs text-[rgb(var(--bn-muted))]">
                      No matching communities yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {universalSearchResults.communities.map((comm) => {
                        const isJoined = joinedCommunityIds.has(comm.id);
                        const count = communityMembers.filter(
                          (m) => m.community_id === comm.id
                        ).length;
                        return (
                          <div
                            key={comm.id}
                            className="rounded-2xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-4 flex items-center justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => openCommunityDetail(comm.id)}
                              className="text-left"
                            >
                              <p className="text-sm font-bold text-[rgb(var(--bn-text))] hover:underline">
                                {comm.name}
                              </p>
                              <p className="text-xs text-[rgb(var(--bn-muted))]">
                                {comm.category} · {count} {count === 1 ? 'member' : 'members'}
                              </p>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleJoinCommunity(comm.id)}
                              className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                                isJoined
                                  ? 'bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))]'
                                  : 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                              }`}
                            >
                              {isJoined ? 'Joined' : 'Join'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}
              {(searchCategory === 'Videos' || searchCategory === 'Photos') && (
                <section className="space-y-3">
                  <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">
                    {searchCategory} (
                    {searchCategory === 'Videos'
                      ? universalSearchResults.videos.length
                      : universalSearchResults.photos.length}
                    )
                  </h3>
                  <div className="space-y-4">
                    {(searchCategory === 'Videos'
                      ? universalSearchResults.videos
                      : universalSearchResults.photos
                    ).map((post) => renderPostCard(post))}
                  </div>
                </section>
              )}
              {(searchCategory === 'Top' || searchCategory === 'Posts') && (
                <section className="space-y-3">
                  <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">
                    Posts ({universalSearchResults.posts.length})
                  </h3>
                  {universalSearchResults.posts.length === 0 ? (
                    <p className="text-xs text-[rgb(var(--bn-muted))]">No matching posts found.</p>
                  ) : (
                    <div className="space-y-4">
                      {universalSearchResults.posts.filter((post) => post.is_adult_only !== true || (currentUserProfile?.is_adult === true && currentUserProfile.age_tier === 'adult')).map((post) => renderPostCard(post))}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
          {/* SCREEN 3: BLIPNUVIA AI — UNIFIED MULTIMODAL COMPOSER */}
          {screen === 'ai' && (
            <div className="fixed inset-0 z-40 flex h-[100dvh] w-full flex-col overflow-hidden bg-[rgb(var(--bn-bg))] px-3 pt-[max(env(safe-area-inset-top),0.75rem)] pb-[max(env(safe-area-inset-bottom),0.75rem)] sm:px-5">
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[rgb(var(--bn-line))] pb-4">
                <div className="flex items-center gap-3.5">
                  <button type="button" onClick={() => setScreen('home')} aria-label="Close BLIPNUVIA AI" className="h-9 w-9 rounded-full border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-jade))]">←</button>
                  <BlipNuviaAIRobot size="md" />
                  <div>
                    <h2 className="text-base font-extrabold text-[rgb(var(--bn-text))]">BLIPNUVIA AI</h2>
                    <p className="text-xs text-[rgb(var(--bn-text))]">
                      Multimodal assistant — ask with text, voice notes, photos, videos, or files.
                    </p>
                  </div>
                </div>
                {aiMessages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAiMessages([])}
                    className="text-xs font-bold text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-text))]"
                  >
                    Clear
                  </button>
                )}
              </div>
              {aiError && (
                <div className="rounded-2xl bg-[rgb(var(--bn-jade)/0.15)] border border-[rgb(var(--bn-jade)/0.4)] text-[rgb(var(--bn-jade))] px-3.5 py-2 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span>{aiError}</span>
                </div>
              )}
              {aiMessages.length === 0 && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-card))] p-4 text-sm leading-relaxed text-[rgb(var(--bn-text))]">Hey buddy! I&apos;m BLIPNUVIA AI, your intelligent assistant. I&apos;m here to help you explore, connect, create and get more from the BlipNuvia community. What can I help you with today?</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    'Give me post ideas for my BLIPNUVIA account',
                    'Draft a short video script about a new topic',
                    'Help me write a community welcome post',
                    'Explain a topic simply for creators',
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleAskAI(prompt)}
                      className="text-left p-3 rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-semibold text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))] transition"
                    >
                      ✨ {prompt}
                    </button>
                  ))}
                  </div>
                </div>
              )}
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain py-3">
                {aiMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line space-y-2 ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                          : 'bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))]'
                      }`}
                    >
                      {msg.imagePreview && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={msg.imagePreview}
                          alt="Uploaded to BLIPNUVIA AI"
                          className="max-h-44 rounded-xl object-cover"
                        />
                      )}
                      {msg.videoPreview && (
                        <video
                          src={msg.videoPreview}
                          controls
                          playsInline
                          className="max-h-44 rounded-xl bg-black"
                        />
                      )}
                      {msg.fileName && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgb(var(--bn-text)/0.15)] px-2.5 py-0.5 text-[11px] font-semibold">
                          <FileText size={11} /> {msg.fileName}
                        </span>
                      )}
                      {msg.hasAudio && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--bn-text)/0.15)] px-2.5 py-0.5 text-[11px] font-semibold">
                          <Mic size={11} /> Voice note attached
                        </span>
                      )}
                      <p>{msg.text}</p>
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div className="flex items-center gap-2 text-xs text-[rgb(var(--bn-text))]">
                    <Loader2 size={14} className="animate-spin text-[rgb(var(--bn-jade))]" />
                    <span>BLIPNUVIA AI is processing your request...</span>
                  </div>
                )}
              </div>
              {(aiImagePreview || aiVideoPreview || aiDocFile || recordedAudioBlob || isRecordingAudio) && (
                <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-2.5 flex items-center justify-between gap-2 text-xs text-[rgb(var(--bn-text))]">
                  <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
                    {aiImagePreview && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={aiImagePreview}
                        alt="Preview"
                        className="h-10 w-10 rounded-lg object-cover border border-[rgb(var(--bn-jade)/0.4)]"
                      />
                    )}
                    {aiVideoPreview && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[rgb(var(--bn-jade)/0.2)] text-[rgb(var(--bn-jade))] font-bold">
                        <Video size={13} /> {aiVideoFile?.name || 'Video attached'}
                      </span>
                    )}
                    {aiDocFile && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] font-bold truncate max-w-[200px]">
                        <FileText size={13} /> {aiDocFile.name}
                      </span>
                    )}
                    {isRecordingAudio && (
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[rgb(var(--bn-jade))]">
                          <span className="h-2 w-2 rounded-full bg-[rgb(var(--bn-jade))] animate-ping" />
                          Recording voice... {recordingSeconds}s
                        </span>
                        <button
                          type="button"
                          onClick={stopAudioRecording}
                          className="px-2.5 py-1 rounded-full bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-[11px] font-bold flex items-center gap-1"
                        >
                          <Square size={10} /> Stop
                        </button>
                      </div>
                    )}
                    {recordedAudioBlob && !isRecordingAudio && (
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 font-bold text-[rgb(var(--bn-jade))]">
                          <Mic size={13} /> Voice note ({recordingSeconds}s)
                        </span>
                        {recordedAudioUrl && (
                          <audio src={recordedAudioUrl} controls className="h-7 max-w-[160px]" />
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (isRecordingAudio) stopAudioRecording();
                      setAiImageFile(null);
                      setAiImagePreview('');
                      setAiVideoFile(null);
                      setAiVideoPreview('');
                      setAiDocFile(null);
                      if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
                      setRecordedAudioBlob(null);
                      setRecordedAudioUrl('');
                    }}
                    className="text-xs font-bold text-[rgb(var(--bn-jade))] shrink-0"
                  >
                    Remove
                  </button>
                </div>
              )}
              <input
                ref={aiImageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAiImageFile(file);
                    setAiImagePreview(URL.createObjectURL(file));
                  }
                  e.target.value = '';
                }}
              />
              <input
                ref={aiVideoInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAiVideoFile(file);
                    setAiVideoPreview(URL.createObjectURL(file));
                  }
                  e.target.value = '';
                }}
              />
              <input
                ref={aiDocInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt,.csv,.md,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAiDocFile(file);
                  }
                  e.target.value = '';
                }}
              />
              <div className="relative pt-2 border-t border-[rgb(var(--bn-line))]">
                {showAiPlusMenu && (
                  <div className="absolute bottom-16 left-0 z-30 w-52 rounded-2xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] shadow-2xl p-1.5 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAiPlusMenu(false);
                        if (isRecordingAudio) stopAudioRecording();
                        else startAudioRecording();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.1)] text-left"
                    >
                      <span className="h-7 w-7 rounded-full bg-[rgb(var(--bn-jade)/0.2)] text-[rgb(var(--bn-jade))] flex items-center justify-center">
                        <Mic size={14} />
                      </span>
                      <span>Voice Note</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAiPlusMenu(false);
                        aiImageInputRef.current?.click();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.1)] text-left"
                    >
                      <span className="h-7 w-7 rounded-full bg-[rgb(var(--bn-jade)/0.2)] text-[rgb(var(--bn-jade))] flex items-center justify-center">
                        <ImageIcon size={14} />
                      </span>
                      <span>Photos</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAiPlusMenu(false);
                        aiVideoInputRef.current?.click();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.1)] text-left"
                    >
                      <span className="h-7 w-7 rounded-full bg-[rgb(var(--bn-jade)/0.2)] text-[rgb(var(--bn-jade))] flex items-center justify-center">
                        <Video size={14} />
                      </span>
                      <span>Videos</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAiPlusMenu(false);
                        aiDocInputRef.current?.click();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.1)] text-left"
                    >
                      <span className="h-7 w-7 rounded-full bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))] flex items-center justify-center">
                        <FileText size={14} />
                      </span>
                      <span>Files</span>
                    </button>
                  </div>
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAskAI();
                  }}
                  className="flex items-center gap-2 rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] focus-within:border-[rgb(var(--bn-jade))] px-2 py-1.5"
                >
                  <button
                    type="button"
                    onClick={() => setShowAiPlusMenu((prev) => !prev)}
                    aria-label="Add attachment"
                    className="h-9 w-9 rounded-full bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] flex items-center justify-center shrink-0 hover:bg-[rgb(var(--bn-jade))] transition"
                  >
                    <Plus size={18} strokeWidth={2.6} />
                  </button>
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Ask BlipNuvia anything..."
                    className="flex-1 min-w-0 bg-transparent px-2 py-1.5 text-sm text-[rgb(var(--bn-text))] placeholder:text-[rgb(var(--bn-text)/0.7)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={aiLoading}
                    aria-label="Send message"
                    className="h-9 px-4 rounded-full bg-[rgb(var(--bn-jade))] hover:bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50 transition"
                  >
                    <Send size={14} />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            </div>
          )}
          {/* SCREEN 4: CREATOR STUDIO */}
          {screen === 'studio' && (
            <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-5 space-y-5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h2 className="text-lg font-extrabold text-[rgb(var(--bn-text))]">Creator Studio</h2>
                  <p className="text-xs text-[rgb(var(--bn-text))]">
                    Real engagement metrics, sounds, and content management from your BLIPNUVIA records.
                  </p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      if (!userId) setShowAuthModal(true);
                      else {
                        setComposerMode('post');
                        setShowComposer(true);
                      }
                    }}
                    className="px-3.5 py-2 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold"
                  >
                    + New Post
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('editor')}
                    className="px-3.5 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))] text-xs font-bold"
                  >
                    Video Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('sounds')}
                    className="px-3.5 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-jade)/0.4)] text-[rgb(var(--bn-jade))] text-xs font-bold"
                  >
                    Sounds Library
                  </button>
                </div>
              </div>
              {!userId ? (
                <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 text-xs text-[rgb(var(--bn-text))] flex items-center justify-between">
                  <span>Sign in to view your Creator Studio analytics and posts.</span>
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] font-bold"
                  >
                    Sign In
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] p-3.5 border border-[rgb(var(--bn-line))]">
                      <p className="text-[11px] text-[rgb(var(--bn-muted))] font-semibold">Published Posts</p>
                      <p className="mt-1 text-xl font-extrabold text-[rgb(var(--bn-text))]">{myPosts.length}</p>
                    </div>
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] p-3.5 border border-[rgb(var(--bn-line))]">
                      <p className="text-[11px] text-[rgb(var(--bn-muted))] font-semibold">Followers</p>
                      <p className="mt-1 text-xl font-extrabold text-[rgb(var(--bn-text))]">
                        {myFollowersCount}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] p-3.5 border border-[rgb(var(--bn-line))]">
                      <p className="text-[11px] text-[rgb(var(--bn-muted))] font-semibold">Likes Received</p>
                      <p className="mt-1 text-xl font-extrabold text-[rgb(var(--bn-jade))]">
                        {myTotalLikesReceived}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] p-3.5 border border-[rgb(var(--bn-line))]">
                      <p className="text-[11px] text-[rgb(var(--bn-muted))] font-semibold">Comments</p>
                      <p className="mt-1 text-xl font-extrabold text-[rgb(var(--bn-jade))]">
                        {myTotalCommentsReceived}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">Your Content</h3>
                    {myPosts.length === 0 ? (
                      <p className="text-xs text-[rgb(var(--bn-muted))]">
                        You have not published any posts yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {myPosts.map((p) => {
                          const pLikes = likes.filter((l) => l.post_id === p.id).length;
                          const pComments = comments.filter((c) => c.post_id === p.id).length;
                          return (
                            <div
                              key={p.id}
                              className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3 flex items-center justify-between gap-3 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-[rgb(var(--bn-text))] truncate">
                                  {p.title || p.body || 'Media Post'}
                                </p>
                                <p className="text-[11px] text-[rgb(var(--bn-muted))]">
                                  {formatTimeAgo(p.created_at)} · {pLikes} likes · {pComments} comments
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeletePost(p.id)}
                                className="p-2 rounded-full text-[rgb(var(--bn-jade))] hover:bg-[rgb(var(--bn-jade)/0.15)]"
                                title="Delete post"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setScreen('monetisation')}
                  className="p-3 rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]"
                >
                  💎 Monetisation
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('wallet')}
                  className="p-3 rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]"
                >
                  👛 Creator Wallet
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('settings')}
                  className="p-3 rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]"
                >
                  ⚙️ Settings
                </button>
              </div>
            </div>
          )}
          {/* SCREEN 5: COMPLETE VIDEO CREATION, EDITING STUDIO & PUBLISHING PIPELINE */}
          {screen === 'editor' && (
            <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-4 sm:p-5 space-y-4">
              {/* Stage Stepper Header */}
              <div className="flex items-center justify-between gap-2 border-b border-[rgb(var(--bn-line))] pb-3 flex-wrap">
                <div className="flex items-center gap-2">
                  {editorStage !== 'create' && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditorStage(editorStage === 'publish' ? 'edit' : 'create')
                      }
                      className="h-8 w-8 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] flex items-center justify-center text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]"
                      aria-label="Back"
                    >
                      <ArrowLeft size={15} />
                    </button>
                  )}
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[rgb(var(--bn-text))]">
                      {editorStage === 'create'
                        ? 'Create Video'
                        : editorStage === 'edit'
                        ? 'BlipNuvia Video Studio'
                        : 'Prepare & Publish'}
                    </h2>
                    <p className="text-[11px] text-[rgb(var(--bn-text))]">
                      {editorStage === 'create'
                        ? 'Record with your camera or upload a video clip.'
                        : editorStage === 'edit'
                        ? 'Add sounds, trim, overlays, filters, effects & voice-over.'
                        : 'Add caption, cover, visibility & publish to Feed or Story.'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold">
                  {(['create', 'edit', 'publish'] as EditorStage[]).map((st, i) => (
                    <span
                      key={st}
                      className={`px-2.5 py-1 rounded-full capitalize ${
                        editorStage === st
                          ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                          : 'bg-[rgb(var(--bn-bg)/0.8)] text-[rgb(var(--bn-muted))] border border-[rgb(var(--bn-line))]'
                      }`}
                    >
                      {i + 1}. {st}
                    </span>
                  ))}
                </div>
              </div>
              <input
                ref={editorInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (editorVideoPreview) URL.revokeObjectURL(editorVideoPreview);
                    setEditorVideoFile(file);
                    setEditorVideoPreview(URL.createObjectURL(file));
                    setTrimStart(0);
                    setTrimEnd(0);
                  }
                  e.target.value = '';
                }}
              />
              {/* STAGE 1: CREATE (RECORD VIDEO OR UPLOAD VIDEO) */}
              {editorStage === 'create' && (
                <div className="space-y-4">
                  {cameraError && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-jade)/0.15)] border border-[rgb(var(--bn-jade)/0.4)] text-[rgb(var(--bn-jade))] px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2">
                      <AlertCircle size={15} className="shrink-0" />
                      <span>{cameraError}</span>
                    </div>
                  )}
                  {activeSelectedSound && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-jade)/0.4)] p-3 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <Music size={15} className="text-[rgb(var(--bn-jade))] shrink-0" />
                        <span className="font-bold text-[rgb(var(--bn-text))] truncate">
                          Selected Sound: {activeSelectedSound.title}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSoundId(null);
                          setSelectedSoundAudioUrl('');
                        }}
                        className="text-[11px] font-bold text-[rgb(var(--bn-jade))]"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  {isCameraOpen ? (
                    <div className="space-y-3">
                      <div className="relative rounded-3xl overflow-hidden bg-black border border-[rgb(var(--bn-jade)/0.5)] aspect-[9/16] max-h-[420px] mx-auto flex items-center justify-center">
                        <video
                          ref={liveCameraVideoRef}
                          autoPlay
                          muted
                          playsInline
                          className="h-full w-full object-cover"
                        />
                        {isRecordingVideo && (
                          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                            <span>REC {formatDurationSeconds(videoRecordSeconds)}</span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            openCameraStream(
                              cameraFacingMode === 'environment' ? 'user' : 'environment'
                            )
                          }
                          disabled={isRecordingVideo}
                          title="Switch camera"
                          className="absolute top-3 right-3 h-9 w-9 rounded-full bg-black/70 border border-[rgb(var(--bn-line))] text-white flex items-center justify-center disabled:opacity-40"
                        >
                          <SwitchCamera size={16} />
                        </button>
                      </div>
                      <div className="flex items-center justify-center gap-3">
                        {!isRecordingVideo ? (
                          <button
                            type="button"
                            onClick={handleStartVideoRecording}
                            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold flex items-center gap-2 shadow-[0_0_18px_rgb(var(--bn-jade)/0.45)]"
                          >
                            <Disc size={15} />
                            <span>Start Recording</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleStopVideoRecording}
                            className="px-5 py-2.5 rounded-full bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold flex items-center gap-2"
                          >
                            <Square size={13} />
                            <span>Stop Recording</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={closeCameraStream}
                          className="px-4 py-2.5 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))] text-xs font-bold"
                        >
                          Cancel Camera
                        </button>
                      </div>
                    </div>
                  ) : editorVideoPreview ? (
                    <div className="space-y-3">
                      <div className="rounded-3xl overflow-hidden bg-black border border-[rgb(var(--bn-line))] max-h-[380px] flex items-center justify-center">
                        <video
                          src={editorVideoPreview}
                          controls
                          playsInline
                          className="max-h-[380px] w-full object-contain"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => openCameraStream(cameraFacingMode)}
                            className="px-3.5 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]"
                          >
                            Retake Video
                          </button>
                          <button
                            type="button"
                            onClick={() => editorInputRef.current?.click()}
                            className="px-3.5 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]"
                          >
                            Replace File
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (editorVideoPreview) URL.revokeObjectURL(editorVideoPreview);
                              setEditorVideoFile(null);
                              setEditorVideoPreview('');
                            }}
                            className="px-3.5 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-jade))]"
                          >
                            Remove
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditorStage('edit')}
                          className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[0_0_16px_rgb(var(--bn-jade)/0.4)]"
                        >
                          <span>Continue to Editing</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 py-2">
                      <button
                        type="button"
                        onClick={() => openCameraStream('environment')}
                        className="rounded-3xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] hover:border-[rgb(var(--bn-jade))] p-6 text-left space-y-2.5 transition group"
                      >
                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] flex items-center justify-center">
                          <Camera size={22} />
                        </div>
                        <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">Record Video</h3>
                        <p className="text-xs text-[rgb(var(--bn-muted))]">
                          Open your front or rear camera to capture a new video clip directly in BlipNuvia.
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => editorInputRef.current?.click()}
                        className="rounded-3xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] hover:border-[rgb(var(--bn-jade))] p-6 text-left space-y-2.5 transition group"
                      >
                        <div className="h-12 w-12 rounded-2xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-jade)/0.5)] text-[rgb(var(--bn-jade))] flex items-center justify-center">
                          <Upload size={22} />
                        </div>
                        <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">Upload Video</h3>
                        <p className="text-xs text-[rgb(var(--bn-muted))]">
                          Select a video from your phone gallery or computer to trim, style, and add sounds.
                        </p>
                      </button>
                    </div>
                  )}
                  {videoDrafts.length > 0 && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3.5 space-y-2">
                      <p className="text-xs font-extrabold text-[rgb(var(--bn-text))]">
                        Saved Video Edit Presets ({videoDrafts.length})
                      </p>
                      <div className="flex gap-2 overflow-x-auto">
                        {videoDrafts.map((vd) => (
                          <button
                            key={vd.id}
                            type="button"
                            onClick={() => {
                              setEditorCaption(vd.caption);
                              setEditorTag(vd.tag);
                              setEditorVisibility(vd.visibility);
                              setSelectedSoundId(vd.selectedSoundId);
                              setFilterId(vd.filterId);
                              setEffectId(vd.effectId);
                              setTextOverlays(vd.textOverlays);
                              setStickers(vd.stickers);
                              setOriginalVolume(vd.originalVolume);
                              setSoundVolume(vd.soundVolume);
                              setVoiceoverVolume(vd.voiceoverVolume);
                              showToast('Loaded saved edit preset.');
                            }}
                            className="shrink-0 px-3 py-1.5 rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-[11px] font-bold text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]"
                          >
                            {vd.caption.slice(0, 22) || `Preset (${vd.filterId})`}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {/* STAGE 2: VISUAL VIDEO EDITING STUDIO */}
              {editorStage === 'edit' && editorVideoPreview && (
                <div className="space-y-4">
                  {/* Top Action Bar: Undo, Redo, Reset, Save Draft, Next */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleEditorUndo}
                        disabled={editorUndoStack.length === 0}
                        title="Undo"
                        className="h-8 w-8 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))] flex items-center justify-center disabled:opacity-35"
                      >
                        <RotateCcw size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={handleEditorRedo}
                        disabled={editorRedoStack.length === 0}
                        title="Redo"
                        className="h-8 w-8 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))] flex items-center justify-center disabled:opacity-35"
                      >
                        <RotateCw size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={handleEditorReset}
                        className="px-3 py-1.5 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-[11px] font-bold text-[rgb(var(--bn-text))] hover:text-[rgb(var(--bn-text))]"
                      >
                        Reset
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSaveVideoProjectDraft}
                        className="px-3.5 py-1.5 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]"
                      >
                        Save Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editorPreviewVideoRef.current && !editorPreviewVideoRef.current.paused) {
                            editorPreviewVideoRef.current.pause();
                            editorPreviewSoundAudioRef.current?.pause();
                            editorPreviewVOAudioRef.current?.pause();
                            setEditorIsPlaying(false);
                          }
                          captureCoverThumbnailAtTime(editorCurrentTime || trimStart);
                          setEditorStage('publish');
                        }}
                        className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold inline-flex items-center gap-1 shadow-[0_0_16px_rgb(var(--bn-jade)/0.4)]"
                      >
                        <span>Next</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                  {/* Interactive Video Canvas Preview + Live Overlays */}
                  <div className="relative mx-auto w-full max-w-[330px] rounded-3xl overflow-hidden bg-black border border-[rgb(var(--bn-line))] shadow-2xl">
                    {/* Add Sound Top Pill (TikTok-inspired convenience in BlipNuvia Dark Neon) */}
                    <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => setShowEditorSoundSheet(true)}
                        className="max-w-full px-3.5 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-[rgb(var(--bn-line))] text-xs font-bold text-white inline-flex items-center gap-1.5 hover:border-[rgb(var(--bn-jade))]"
                      >
                        <Music size={13} className="text-[rgb(var(--bn-jade))] shrink-0" />
                        <span className="truncate">
                          {activeSelectedSound ? activeSelectedSound.title : 'Add Sound'}
                        </span>
                      </button>
                    </div>
                    <div
                      className={`relative aspect-[9/16] w-full flex items-center justify-center overflow-hidden ${
                        effectId === 'neon_frame' ? 'ring-4 ring-inset ring-[rgb(var(--bn-jade))]' : ''
                      }`}
                    >
                      <video
                        ref={editorPreviewVideoRef}
                        src={editorVideoPreview}
                        playsInline
                        style={{
                          filter: activeFilterCss,
                          transform:
                            effectId === 'mirror'
                              ? 'scaleX(-1)'
                              : effectId === 'pulse' && editorIsPlaying
                              ? 'scale(1.04)'
                              : 'none',
                        }}
                        onLoadedMetadata={(e) => {
                          const dur = e.currentTarget.duration || 0;
                          setEditorVideoDuration(dur);
                          if (trimEnd === 0 || trimEnd > dur) {
                            setTrimEnd(Number(dur.toFixed(1)));
                          }
                        }}
                        onTimeUpdate={(e) => {
                          const t = e.currentTarget.currentTime;
                          setEditorCurrentTime(t);
                          if (trimEnd > 0 && t >= trimEnd) {
                            e.currentTarget.pause();
                            editorPreviewSoundAudioRef.current?.pause();
                            editorPreviewVOAudioRef.current?.pause();
                            e.currentTarget.currentTime = trimStart;
                            setEditorIsPlaying(false);
                          }
                        }}
                        onEnded={() => {
                          editorPreviewSoundAudioRef.current?.pause();
                          editorPreviewVOAudioRef.current?.pause();
                          setEditorIsPlaying(false);
                        }}
                        onClick={toggleEditorPreviewPlayback}
                        className="h-full w-full object-contain cursor-pointer transition-transform duration-300"
                      />
                      {effectId === 'vignette' && (
                        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,transparent_48%,rgba(0,0,0,0.72)_100%)]" />
                      )}
                      {/* Live Time-Synced Text Overlays */}
                      {textOverlays.map((ov) => {
                        const visible =
                          editorCurrentTime >= ov.startTime &&
                          editorCurrentTime <= (ov.endTime || editorVideoDuration || 999);
                        if (!visible) return null;
                        const fontClass =
                          ov.fontFamily === 'serif'
                            ? 'font-serif'
                            : ov.fontFamily === 'mono'
                            ? 'font-mono'
                            : ov.fontFamily === 'cursive'
                            ? 'blipnuvia-manrope font-bold'
                            : 'font-sans';
                        return (
                          <button
                            key={ov.id}
                            type="button"
                            onClick={() => {
                              setActiveTextId(ov.id);
                              setEditorToolTab('text');
                            }}
                            style={{
                              left: `${ov.xPercent}%`,
                              top: `${ov.yPercent}%`,
                              fontSize: `${ov.fontSize}px`,
                              color: ov.color,
                              backgroundColor: ov.bgColor,
                              textAlign: ov.align,
                            }}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg font-extrabold leading-tight max-w-[85%] break-words ${fontClass} ${
                              activeTextId === ov.id ? 'ring-2 ring-[rgb(var(--bn-jade))]' : ''
                            }`}
                          >
                            {ov.text}
                          </button>
                        );
                      })}
                      {/* Live Sticker Overlays */}
                      {stickers.map((st) => (
                        <span
                          key={st.id}
                          style={{
                            left: `${st.xPercent}%`,
                            top: `${st.yPercent}%`,
                            fontSize: `${Math.round(32 * st.scale)}px`,
                          }}
                          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 select-none"
                        >
                          {st.emoji}
                        </span>
                      ))}
                      {/* Play / Pause Center Overlay Button */}
                      <button
                        type="button"
                        onClick={toggleEditorPreviewPlayback}
                        aria-label={editorIsPlaying ? 'Pause preview' : 'Play preview'}
                        className="absolute bottom-3 left-3 h-9 w-9 rounded-full bg-black/70 border border-[rgb(var(--bn-line))] text-white flex items-center justify-center"
                      >
                        {editorIsPlaying ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
                      </button>
                      <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/70 text-[10px] font-bold text-white">
                        {formatDurationSeconds(editorCurrentTime)} /{' '}
                        {formatDurationSeconds(trimEnd || editorVideoDuration)}
                      </span>
                    </div>
                    {/* Hidden Synchronized Audio Elements for Added Sound & Voice-over */}
                    {selectedSoundAudioUrl && (
                      <audio ref={editorPreviewSoundAudioRef} src={selectedSoundAudioUrl} preload="auto" />
                    )}
                    {editorVOUrl && (
                      <audio ref={editorPreviewVOAudioRef} src={editorVOUrl} preload="auto" />
                    )}
                  </div>
                  {/* Mobile-Friendly Horizontal Tool Strip */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {(
                      [
                        { id: 'sound', label: 'Sound', icon: Music },
                        { id: 'trim', label: 'Trim', icon: Scissors },
                        { id: 'text', label: 'Text', icon: Type },
                        { id: 'stickers', label: 'Stickers', icon: Smile },
                        { id: 'filters', label: 'Filters', icon: Palette },
                        { id: 'effects', label: 'Effects', icon: Wand2 },
                        { id: 'voiceover', label: 'Voice-over', icon: Mic },
                        { id: 'audio', label: 'Audio Mix', icon: Volume2 },
                      ] as { id: EditorToolTab; label: string; icon: React.ComponentType<{ size?: number }> }[]
                    ).map((tool) => {
                      const IconComp = tool.icon;
                      const active = editorToolTab === tool.id;
                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => {
                            setEditorToolTab(tool.id);
                            if (tool.id === 'sound' && !activeSelectedSound) {
                              setShowEditorSoundSheet(true);
                            }
                          }}
                          className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border transition ${
                            active
                              ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] border-transparent'
                              : 'bg-[rgb(var(--bn-bg)/0.8)] border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))] hover:text-[rgb(var(--bn-text))]'
                          }`}
                        >
                          <IconComp size={14} />
                          <span>{tool.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {/* TOOL PANEL 1: SOUND */}
                  {editorToolTab === 'sound' && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between gap-2.5">
                        <p className="font-extrabold text-[rgb(var(--bn-text))]">Attached Sound</p>
                        <button
                          type="button"
                          onClick={() => setShowEditorSoundSheet(true)}
                          className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] font-bold"
                        >
                          {activeSelectedSound ? 'Replace Sound' : '+ Browse Sounds'}
                        </button>
                      </div>
                      {activeSelectedSound ? (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2 rounded-xl bg-[rgb(var(--bn-card))] p-3 border border-[rgb(var(--bn-line))]">
                            <div className="min-w-0">
                              <p className="font-bold text-[rgb(var(--bn-text))] truncate">
                                {activeSelectedSound.title}
                              </p>
                              <p className="text-[11px] text-[rgb(var(--bn-muted))]">
                                {activeSelectedSound.artist_name || 'Original Sound'} ·{' '}
                                {formatDurationSeconds(activeSelectedSound.duration_seconds)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                pushEditorUndoSnapshot();
                                setSelectedSoundId(null);
                                setSelectedSoundAudioUrl('');
                              }}
                              className="px-3 py-1 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] font-bold"
                            >
                              Remove
                            </button>
                          </div>
                          <div>
                            <div className="flex justify-between text-[11px] text-[rgb(var(--bn-text))] mb-1">
                              <span>Sound Start Offset</span>
                              <span>{soundStartOffset.toFixed(1)}s</span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={Math.max(10, (activeSelectedSound.duration_seconds || 30) - 1)}
                              step={0.5}
                              value={soundStartOffset}
                              onChange={(e) => setSoundStartOffset(Number(e.target.value))}
                              className="w-full accent-[rgb(var(--bn-jade))]"
                            />
                          </div>
                        </div>
                      ) : (
                        <p className="text-[rgb(var(--bn-muted))]">
                          No sound attached yet. Tap &ldquo;+ Browse Sounds&rdquo; to pick an original audio track or voice clip.
                        </p>
                      )}
                    </div>
                  )}
                  {/* TOOL PANEL 2: VIDEO TRIMMING */}
                  {editorToolTab === 'trim' && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <p className="font-extrabold text-[rgb(var(--bn-text))]">Trim Video Clip</p>
                        <span className="px-2.5 py-0.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] font-bold">
                          Resulting Duration:{' '}
                          {Math.max(0.5, (trimEnd || editorVideoDuration) - trimStart).toFixed(1)}s
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        <div>
                          <div className="flex justify-between text-[11px] text-[rgb(var(--bn-text))] mb-1">
                            <span>Start Time</span>
                            <span>{trimStart.toFixed(1)}s</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={Math.max(0, (trimEnd || editorVideoDuration) - 0.5)}
                            step={0.1}
                            value={trimStart}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setTrimStart(val);
                              if (editorPreviewVideoRef.current) {
                                editorPreviewVideoRef.current.currentTime = val;
                              }
                            }}
                            className="w-full accent-[rgb(var(--bn-jade))]"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-[11px] text-[rgb(var(--bn-text))] mb-1">
                            <span>End Time</span>
                            <span>{(trimEnd || editorVideoDuration).toFixed(1)}s</span>
                          </div>
                          <input
                            type="range"
                            min={Math.min(editorVideoDuration, trimStart + 0.5)}
                            max={editorVideoDuration || 1}
                            step={0.1}
                            value={trimEnd || editorVideoDuration}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setTrimEnd(val);
                              if (editorPreviewVideoRef.current) {
                                editorPreviewVideoRef.current.currentTime = val;
                              }
                            }}
                            className="w-full accent-[rgb(var(--bn-jade))]"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  {/* TOOL PANEL 3: TEXT OVERLAYS */}
                  {editorToolTab === 'text' && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 space-y-3 text-xs">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newOverlayText}
                          onChange={(e) => setNewOverlayText(e.target.value)}
                          placeholder="Enter text overlay..."
                          className="flex-1 rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const txt = newOverlayText.trim();
                            if (!txt) return;
                            pushEditorUndoSnapshot();
                            const id = `txt_${Date.now()}`;
                            setTextOverlays((prev) => [
                              ...prev,
                              {
                                id,
                                text: txt,
                                xPercent: 50,
                                yPercent: 45,
                                fontFamily: 'sans',
                                fontSize: 22,
                                color: '#FFFFFF',
                                bgColor: 'rgba(0,0,0,0.65)',
                                align: 'center',
                                startTime: trimStart,
                                endTime: trimEnd || editorVideoDuration || 60,
                              },
                            ]);
                            setActiveTextId(id);
                            setNewOverlayText('');
                          }}
                          className="px-4 py-2 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] font-bold"
                        >
                          Add Text
                        </button>
                      </div>
                      {textOverlays.length > 0 && (
                        <div className="space-y-3 pt-2 border-t border-[rgb(var(--bn-line))]">
                          <div className="flex gap-1.5 overflow-x-auto">
                            {textOverlays.map((ov) => (
                              <button
                                key={ov.id}
                                type="button"
                                onClick={() => setActiveTextId(ov.id)}
                                className={`px-3 py-1 rounded-full font-bold shrink-0 ${
                                  activeTextId === ov.id
                                    ? 'bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                                    : 'bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-text))]'
                                }`}
                              >
                                {ov.text.slice(0, 16)}
                              </button>
                            ))}
                          </div>
                          {(() => {
                            const selectedOv =
                              textOverlays.find((o) => o.id === activeTextId) || textOverlays[0];
                            if (!selectedOv) return null;
                            const updateOv = (patch: Partial<VideoTextOverlay>) => {
                              setTextOverlays((prev) =>
                                prev.map((o) => (o.id === selectedOv.id ? { ...o, ...patch } : o))
                              );
                            };
                            return (
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between gap-2.5">
                                  <input
                                    type="text"
                                    value={selectedOv.text}
                                    onChange={(e) => updateOv({ text: e.target.value })}
                                    className="flex-1 rounded-xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] px-3 py-1.5 text-xs text-[rgb(var(--bn-text))]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      pushEditorUndoSnapshot();
                                      setTextOverlays((prev) =>
                                        prev.filter((o) => o.id !== selectedOv.id)
                                      );
                                    }}
                                    className="px-3 py-1.5 rounded-xl bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] font-bold"
                                  >
                                    Remove
                                  </button>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  <select
                                    value={selectedOv.fontFamily}
                                    onChange={(e) =>
                                      updateOv({
                                        fontFamily: e.target.value as VideoTextOverlay['fontFamily'],
                                      })
                                    }
                                    className="rounded-xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] px-2.5 py-1.5 text-xs text-[rgb(var(--bn-text))]"
                                  >
                                    <option value="sans">Modern Sans</option>
                                    <option value="serif">Editorial Serif</option>
                                    <option value="mono">Mono Code</option>
                                    <option value="cursive">BlipNuvia Script</option>
                                  </select>
                                  <select
                                    value={selectedOv.align}
                                    onChange={(e) =>
                                      updateOv({
                                        align: e.target.value as VideoTextOverlay['align'],
                                      })
                                    }
                                    className="rounded-xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] px-2.5 py-1.5 text-xs text-[rgb(var(--bn-text))]"
                                  >
                                    <option value="center">Align: Center</option>
                                    <option value="left">Align: Left</option>
                                    <option value="right">Align: Right</option>
                                  </select>
                                  <select
                                    value={selectedOv.bgColor}
                                    onChange={(e) => updateOv({ bgColor: e.target.value })}
                                    className="rounded-xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] px-2.5 py-1.5 text-xs text-[rgb(var(--bn-text))]"
                                  >
                                    <option value="rgba(0,0,0,0.65)">Dark Pill</option>
                                    <option value="#4F7A64">Jade</option>
                                    <option value="#0F2A24">Deep Green</option>
                                    <option value="transparent">No Background</option>
                                  </select>
                                  <div className="flex items-center gap-1.5">
                                    {['#FFFFFF', '#4F7A64', '#3FBF8F', '#5CF2C8', '#FACC15'].map(
                                      (col) => (
                                        <button
                                          key={col}
                                          type="button"
                                          onClick={() => updateOv({ color: col })}
                                          style={{ backgroundColor: col }}
                                          className={`h-6 w-6 rounded-full border ${
                                            selectedOv.color === col
                                              ? 'border-[rgb(var(--bn-text))] scale-110'
                                              : 'border-[rgb(var(--bn-text)/0.3)]'
                                          }`}
                                        />
                                      )
                                    )}
                                  </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-[11px] text-[rgb(var(--bn-text))]">
                                  <label>
                                    Size ({selectedOv.fontSize}px)
                                    <input
                                      type="range"
                                      min={14}
                                      max={42}
                                      value={selectedOv.fontSize}
                                      onChange={(e) =>
                                        updateOv({ fontSize: Number(e.target.value) })
                                      }
                                      className="w-full accent-[rgb(var(--bn-jade))]"
                                    />
                                  </label>
                                  <label>
                                    Horizontal ({selectedOv.xPercent}%)
                                    <input
                                      type="range"
                                      min={10}
                                      max={90}
                                      value={selectedOv.xPercent}
                                      onChange={(e) =>
                                        updateOv({ xPercent: Number(e.target.value) })
                                      }
                                      className="w-full accent-[rgb(var(--bn-jade))]"
                                    />
                                  </label>
                                  <label>
                                    Vertical ({selectedOv.yPercent}%)
                                    <input
                                      type="range"
                                      min={12}
                                      max={88}
                                      value={selectedOv.yPercent}
                                      onChange={(e) =>
                                        updateOv({ yPercent: Number(e.target.value) })
                                      }
                                      className="w-full accent-[rgb(var(--bn-jade))]"
                                    />
                                  </label>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  )}
                  {/* TOOL PANEL 4: STICKERS & EMOJIS */}
                  {editorToolTab === 'stickers' && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 space-y-3 text-xs">
                      <p className="font-extrabold text-[rgb(var(--bn-text))]">Tap a Sticker to Place on Video</p>
                      <div className="grid grid-cols-6 gap-2">
                        {BLIPNUVIA_STICKERS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              pushEditorUndoSnapshot();
                              setStickers((prev) => [
                                ...prev,
                                {
                                  id: `stk_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                                  emoji,
                                  xPercent: 50,
                                  yPercent: 35,
                                  scale: 1,
                                },
                              ]);
                            }}
                            className="h-10 rounded-xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] hover:border-[rgb(var(--bn-jade))] text-xl flex items-center justify-center"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                      {stickers.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-[rgb(var(--bn-line))]">
                          {stickers.map((st, idx) => (
                            <div
                              key={st.id}
                              className="flex items-center gap-2 bg-[rgb(var(--bn-card))] p-2 rounded-xl"
                            >
                              <span className="text-lg">{st.emoji}</span>
                              <input
                                type="range"
                                min={10}
                                max={90}
                                value={st.xPercent}
                                onChange={(e) =>
                                  setStickers((prev) =>
                                    prev.map((item, i) =>
                                      i === idx
                                        ? { ...item, xPercent: Number(e.target.value) }
                                        : item
                                    )
                                  )
                                }
                                title="Horizontal position"
                                className="flex-1 accent-[rgb(var(--bn-jade))]"
                              />
                              <input
                                type="range"
                                min={12}
                                max={88}
                                value={st.yPercent}
                                onChange={(e) =>
                                  setStickers((prev) =>
                                    prev.map((item, i) =>
                                      i === idx
                                        ? { ...item, yPercent: Number(e.target.value) }
                                        : item
                                    )
                                  )
                                }
                                title="Vertical position"
                                className="flex-1 accent-[rgb(var(--bn-jade))]"
                              />
                              <input
                                type="range"
                                min={0.6}
                                max={2.2}
                                step={0.1}
                                value={st.scale}
                                onChange={(e) =>
                                  setStickers((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? { ...item, scale: Number(e.target.value) } : item
                                    )
                                  )
                                }
                                title="Size"
                                className="w-16 accent-[rgb(var(--bn-jade))]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  pushEditorUndoSnapshot();
                                  setStickers((prev) => prev.filter((_, i) => i !== idx));
                                }}
                                className="text-[rgb(var(--bn-jade))] font-bold px-1.5"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {/* TOOL PANEL 5: FILTERS */}
                  {editorToolTab === 'filters' && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 space-y-2.5 text-xs">
                      <p className="font-extrabold text-[rgb(var(--bn-text))]">Visual Filters</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {VIDEO_FILTERS.map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => {
                              pushEditorUndoSnapshot();
                              setFilterId(f.id);
                            }}
                            className={`p-2.5 rounded-xl border text-left font-bold transition ${
                              filterId === f.id
                                ? 'bg-gradient-to-r from-[rgb(var(--bn-jade)/0.25)] to-[rgb(var(--bn-jade)/0.25)] border-[rgb(var(--bn-jade))] text-[rgb(var(--bn-text))]'
                                : 'bg-[rgb(var(--bn-card))] border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))]'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* TOOL PANEL 6: EFFECTS */}
                  {editorToolTab === 'effects' && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 space-y-2.5 text-xs">
                      <p className="font-extrabold text-[rgb(var(--bn-text))]">Canvas & Framing Effects</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {VIDEO_EFFECTS.map((ef) => (
                          <button
                            key={ef.id}
                            type="button"
                            onClick={() => {
                              pushEditorUndoSnapshot();
                              setEffectId(ef.id);
                            }}
                            className={`p-2.5 rounded-xl border flex items-center justify-between font-bold transition ${
                              effectId === ef.id
                                ? 'bg-gradient-to-r from-[rgb(var(--bn-jade)/0.25)] to-[rgb(var(--bn-jade)/0.25)] border-[rgb(var(--bn-jade))] text-[rgb(var(--bn-text))]'
                                : 'bg-[rgb(var(--bn-card))] border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))]'
                            }`}
                          >
                            <span>{ef.label}</span>
                            <span className="text-[10px] text-[rgb(var(--bn-jade))]">{ef.badge}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* TOOL PANEL 7: VOICE-OVER */}
                  {editorToolTab === 'voiceover' && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 space-y-3 text-xs">
                      <p className="font-extrabold text-[rgb(var(--bn-text))]">Record Video Voice-Over</p>
                      {editorVOError && (
                        <p className="text-[rgb(var(--bn-jade))] font-semibold">{editorVOError}</p>
                      )}
                      {isRecordingEditorVO ? (
                        <div className="flex items-center justify-between gap-2.5">
                          <span className="inline-flex items-center gap-1.5 text-[rgb(var(--bn-jade))] font-bold">
                            <span className="h-2 w-2 rounded-full bg-[rgb(var(--bn-jade))] animate-ping" />
                            Recording voice-over... {formatDurationSeconds(editorVOSeconds)}
                          </span>
                          <button
                            type="button"
                            onClick={handleStopEditorVoiceover}
                            className="px-4 py-1.5 rounded-full bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] font-bold"
                          >
                            Stop
                          </button>
                        </div>
                      ) : editorVOUrl ? (
                        <div className="space-y-2">
                          <audio src={editorVOUrl} controls className="w-full h-8" />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={handleStartEditorVoiceover}
                              className="px-3.5 py-1.5 rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))] font-bold"
                            >
                              Re-record
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                URL.revokeObjectURL(editorVOUrl);
                                setEditorVOBlob(null);
                                setEditorVOUrl('');
                              }}
                              className="px-3.5 py-1.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] font-bold"
                            >
                              Remove Voice-over
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStartEditorVoiceover}
                          className="px-4 py-2 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] font-bold inline-flex items-center gap-1.5"
                        >
                          <Mic size={14} />
                          <span>Start Voice-over Recording</span>
                        </button>
                      )}
                    </div>
                  )}
                  {/* TOOL PANEL 8: AUDIO VOLUME MIX */}
                  {editorToolTab === 'audio' && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 space-y-3 text-xs">
                      <p className="font-extrabold text-[rgb(var(--bn-text))]">Audio Volume Balance</p>
                      <div>
                        <div className="flex justify-between text-[11px] text-[rgb(var(--bn-text))] mb-1">
                          <span>Original Video Audio</span>
                          <span>{Math.round(originalVolume * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={originalVolume}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setOriginalVolume(v);
                            if (editorPreviewVideoRef.current) editorPreviewVideoRef.current.volume = v;
                          }}
                          className="w-full accent-[rgb(var(--bn-jade))]"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] text-[rgb(var(--bn-text))] mb-1">
                          <span>Added BlipNuvia Sound</span>
                          <span>{Math.round(soundVolume * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          disabled={!selectedSoundId}
                          value={soundVolume}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setSoundVolume(v);
                            if (editorPreviewSoundAudioRef.current)
                              editorPreviewSoundAudioRef.current.volume = v;
                          }}
                          className="w-full accent-[rgb(var(--bn-jade))] disabled:opacity-40"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] text-[rgb(var(--bn-text))] mb-1">
                          <span>Recorded Voice-Over</span>
                          <span>{Math.round(voiceoverVolume * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          disabled={!editorVOUrl}
                          value={voiceoverVolume}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setVoiceoverVolume(v);
                            if (editorPreviewVOAudioRef.current)
                              editorPreviewVOAudioRef.current.volume = v;
                          }}
                          className="w-full accent-[rgb(var(--bn-jade))] disabled:opacity-40"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
              {/* STAGE 3 & 4: PUBLISHING PREPARATION & PUBLISH */}
              {editorStage === 'publish' && editorVideoPreview && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                    {/* Cover Frame Preview */}
                    <div className="sm:col-span-4 space-y-2">
                      <div className="rounded-2xl overflow-hidden bg-black border border-[rgb(var(--bn-line))] aspect-[9/16] max-h-[240px] mx-auto flex items-center justify-center">
                        {editorCoverDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={editorCoverDataUrl}
                            alt="Selected cover"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <video
                            src={editorVideoPreview}
                            muted
                            playsInline
                            style={{ filter: activeFilterCss }}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[rgb(var(--bn-muted))] mb-1">
                          Cover Frame ({editorCoverFrameTime.toFixed(1)}s)
                        </label>
                        <input
                          type="range"
                          min={trimStart}
                          max={trimEnd || editorVideoDuration || 1}
                          step={0.2}
                          value={editorCoverFrameTime}
                          onChange={(e) => {
                            const t = Number(e.target.value);
                            setEditorCoverFrameTime(t);
                            if (editorPreviewVideoRef.current) {
                              editorPreviewVideoRef.current.currentTime = t;
                              captureCoverThumbnailAtTime(t);
                            }
                          }}
                          className="w-full accent-[rgb(var(--bn-jade))]"
                        />
                      </div>
                    </div>
                    {/* Caption, Hashtags, Sound Attribution & Audience Settings */}
                    <div className="sm:col-span-8 space-y-3 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold text-[rgb(var(--bn-muted))] mb-1">
                          Caption & Mentions
                        </label>
                        <textarea
                          rows={3}
                          value={editorCaption}
                          onChange={(e) => setEditorCaption(e.target.value)}
                          placeholder="Describe your video, mention @friends..."
                          className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={editorHashtags}
                          onChange={(e) => setEditorHashtags(e.target.value)}
                          placeholder="#hashtags (e.g. #blipnuvia #music)"
                          className="rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                        />
                        <input
                          type="text"
                          value={editorLocationTag}
                          onChange={(e) => setEditorLocationTag(e.target.value)}
                          placeholder="Location tag (optional)"
                          className="rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                        />
                      </div>
                      {/* Sound Attribution Summary */}
                      <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Music size={14} className="text-[rgb(var(--bn-jade))] shrink-0" />
                          <span className="font-bold text-[rgb(var(--bn-text))] truncate">
                            {activeSelectedSound
                              ? `Sound: ${activeSelectedSound.title} (${
                                  activeSelectedSound.artist_name || 'Original'
                                })`
                              : 'Original video audio (no external sound)'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowEditorSoundSheet(true)}
                          className="text-[11px] font-bold text-[rgb(var(--bn-jade))] shrink-0"
                        >
                          {activeSelectedSound ? 'Change' : 'Add Sound'}
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-[rgb(var(--bn-muted))] mb-1">
                            Audience Visibility
                          </label>
                          <select
                            value={editorVisibility}
                            onChange={(e) =>
                              setEditorVisibility(
                                e.target.value as 'public' | 'followers' | 'private'
                              )
                            }
                            className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3 py-2 text-xs text-[rgb(var(--bn-text))]"
                          >
                            <option value="public">Everyone (Public)</option>
                            <option value="followers">Followers Only</option>
                            <option value="private">Only Me (Private)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[rgb(var(--bn-muted))] mb-1">
                            Post to Community (Optional)
                          </label>
                          <select
                            value={editorCommunityId}
                            onChange={(e) => setEditorCommunityId(e.target.value)}
                            className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3 py-2 text-xs text-[rgb(var(--bn-text))]"
                          >
                            <option value="">Main BlipNuvia Feed</option>
                            {visibleCommunities.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 pt-1">
                        <label className="inline-flex items-center gap-1.5 text-[rgb(var(--bn-text))]">
                          <input
                            type="checkbox"
                            checked={editorAllowComments}
                            onChange={(e) => setEditorAllowComments(e.target.checked)}
                            className="accent-[rgb(var(--bn-jade))]"
                          />
                          <span>Allow comments</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 text-[rgb(var(--bn-text))]">
                          <input
                            type="checkbox"
                            checked={editorAllowSharing}
                            onChange={(e) => setEditorAllowSharing(e.target.checked)}
                            className="accent-[rgb(var(--bn-jade))]"
                          />
                          <span>Allow sharing</span>
                        </label>
                      </div>
                    </div>
                  </div>
                  {editorPublishStatus && (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-jade)/0.4)] px-4 py-2.5 text-xs font-bold text-[rgb(var(--bn-jade))] flex items-center gap-2">
                      <Loader2 size={14} className="animate-spin" />
                      <span>{editorPublishStatus}</span>
                    </div>
                  )}
                  {/* Publish Actions: Back to Edit, Save Draft, Post to Story, Publish to Feed */}
                  <div className="pt-3 border-t border-[rgb(var(--bn-line))] flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditorStage('edit')}
                        disabled={publishingEditedVideo}
                        className="px-3.5 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))]"
                      >
                        ← Back to Editor
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveVideoProjectDraft}
                        disabled={publishingEditedVideo}
                        className="px-3.5 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))]"
                      >
                        Save Draft
                      </button>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <button
                        type="button"
                        disabled={publishingEditedVideo}
                        onClick={() => handlePublishFromVideoStudio('story')}
                        className="px-4 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-jade))] text-[rgb(var(--bn-jade))] text-xs font-extrabold disabled:opacity-50"
                      >
                        Publish to Story
                      </button>
                      <button
                        type="button"
                        disabled={publishingEditedVideo}
                        onClick={() => handlePublishFromVideoStudio('feed')}
                        className="px-5 py-2 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold shadow-[0_0_18px_rgb(var(--bn-jade)/0.45)] disabled:opacity-50"
                      >
                        {publishingEditedVideo ? 'Publishing...' : 'Publish to Feed'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          {/* SCREEN 6: MONETISATION */}
          {screen === 'monetisation' && (
            <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-5 space-y-4">
              <h2 className="text-lg font-extrabold text-[rgb(var(--bn-text))]">Monetisation</h2>
              <p className="text-xs text-[rgb(var(--bn-text))]">
                Creator payout programmes (subscriptions, brand collaborations, and digital products) are currently in preparation. Your real eligibility progress is tracked below:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] p-3.5 border border-[rgb(var(--bn-line))]">
                  <p className="font-bold text-[rgb(var(--bn-text))]">Account Status</p>
                  <p className="mt-1 text-[rgb(var(--bn-text))]">
                    {userId ? 'Active BLIPNUVIA Account' : 'Sign in required'}
                  </p>
                </div>
                <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] p-3.5 border border-[rgb(var(--bn-line))]">
                  <p className="font-bold text-[rgb(var(--bn-text))]">Audience & Content</p>
                  <p className="mt-1 text-[rgb(var(--bn-text))]">
                    {myFollowersCount} followers · {myPosts.length} published posts
                  </p>
                </div>
              </div>
            </div>
          )}
          {/* SCREEN 7: CREATOR WALLET */}
          {screen === 'wallet' && (
            <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-5 space-y-3">
              <h2 className="text-lg font-extrabold text-[rgb(var(--bn-text))]">Creator Wallet</h2>
              <p className="text-2xl font-extrabold text-[rgb(var(--bn-jade))]">$0.00</p>
              <p className="text-xs text-[rgb(var(--bn-muted))]">
                No payment gateway or payout transactions have been recorded for this account yet.
              </p>
            </div>
          )}
          {/* SCREEN 8: COMPREHENSIVE SETTINGS AND PRIVACY */}
          {screen === 'settings' && (
            <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-5 space-y-5">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  {activeSettingsSection !== 'overview' && (
                    <button
                      type="button"
                      onClick={() => setActiveSettingsSection('overview')}
                      className="px-3 py-1 rounded-full bg-[rgb(var(--bn-text)/0.1)] text-xs font-bold text-[rgb(var(--bn-text))]"
                    >
                      ← All
                    </button>
                  )}
                  <h2 className="text-lg font-extrabold text-[rgb(var(--bn-text))]">Settings and Privacy</h2>
                </div>
                {userId && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="px-3.5 py-1.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] border border-[rgb(var(--bn-jade)/0.3)] text-xs font-bold"
                  >
                    Log Out
                  </button>
                )}
              </div>
              {settingsSavedBanner && (
                <p className="text-xs font-bold text-[rgb(var(--bn-text))] bg-gradient-to-r from-[rgb(var(--bn-jade)/0.25)] to-[rgb(var(--bn-jade)/0.25)] border border-[rgb(var(--bn-jade)/0.4)] px-3.5 py-2 rounded-2xl">
                  {settingsSavedBanner}
                </p>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: 'overview', label: 'Edit Profile & Account', icon: UserRound },
                  { id: 'appearance', label: 'Appearance', icon: Palette },
                  { id: 'privacy', label: 'Privacy', icon: Lock },
                  { id: 'content', label: 'Content Preferences', icon: Sliders },
                  { id: 'notifications', label: 'Notifications', icon: Bell },
                  { id: 'messages', label: 'Direct Messages', icon: MessageCircle },
                  { id: 'live', label: 'LIVE', icon: Radio },
                  { id: 'wellbeing', label: 'Time & Wellbeing', icon: Clock },
                  { id: 'language', label: 'Language & Access', icon: Languages },
                  { id: 'permissions', label: 'Permissions & Security', icon: Shield },
                  { id: 'personalisation', label: 'Personalisation', icon: Palette },
                  { id: 'canvas', label: 'Living Canvas', icon: Sparkles },
                  { id: 'policies', label: 'Terms & Policies', icon: FileText },
                ].map((sec) => {
                  const IconComp = sec.icon;
                  const active = activeSettingsSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setActiveSettingsSection(sec.id)}
                      className={`flex items-center gap-2 p-2.5 rounded-2xl text-xs font-bold text-left border transition ${
                        active
                          ? 'bg-gradient-to-r from-[rgb(var(--bn-jade)/0.25)] to-[rgb(var(--bn-jade)/0.25)] border-[rgb(var(--bn-jade))] text-[rgb(var(--bn-text))]'
                          : 'bg-[rgb(var(--bn-bg)/0.8)] border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))] hover:text-[rgb(var(--bn-text))]'
                      }`}
                    >
                      <IconComp size={14} className="text-[rgb(var(--bn-jade))] shrink-0" />
                      <span className="truncate">{sec.label}</span>
                    </button>
                  );
                })}
              </div>
              {activeSettingsSection === 'appearance' && <AppearancePicker onChoose={chooseAppearance} />}
              {activeSettingsSection === 'canvas' && <LivingCanvasPicker />}
              {activeSettingsSection === 'policies' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-[rgb(var(--bn-line))] pt-3">
                  {[
                    ['about', 'About BlipNuvia'],
                    ['features', 'Explore Our Features'],
                    ['guidelines', 'Community Guidelines'],
                    ['safety', 'Safety Centre'],
                    ['support', 'Help & Support'],
                    ['privacy', 'Privacy Policy'],
                    ['terms', 'Terms of Service'],
                    ['deletion', 'Account Deletion Policy'],
                  ].map(([view, label]) => (
                    <button key={view} type="button" onClick={() => { setActiveInfoView(view as typeof activeInfoView); setScreen('info'); }}
                      className="rounded-xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3 py-2 text-left text-xs font-bold text-[rgb(var(--bn-jade))]">
                      {label}
                    </button>
                  ))}
                </div>
              )}
              {activeSettingsSection === 'overview' && (
                <div className="space-y-4 pt-2 border-t border-[rgb(var(--bn-line))]">
                  <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">A. Account & Profile Details</h3>
                  {!userId ? (
                    <button
                      type="button"
                      onClick={() => setShowAuthModal(true)}
                      className="px-4 py-2 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold"
                    >
                      Sign In to Edit Profile
                    </button>
                  ) : (
                    <form onSubmit={handleSaveSettings} className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[rgb(var(--bn-muted))] mb-1">
                          Account Email
                        </label>
                        <input
                          type="text"
                          disabled
                          value={userEmail || ''}
                          className="w-full rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] px-3.5 py-2 text-xs text-[rgb(var(--bn-muted))]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[rgb(var(--bn-muted))] mb-1">
                          Profile Category
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(['Personal', 'Creator', 'Business', 'Professional'] as ProfileType[]).map(
                            (pt) => (
                              <button
                                key={pt}
                                type="button"
                                onClick={() => setEditProfileType(pt)}
                                className={`py-2 rounded-xl text-xs font-bold border ${
                                  editProfileType === pt
                                    ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] border-transparent'
                                    : 'bg-[rgb(var(--bn-bg)/0.8)] text-[rgb(var(--bn-text))] border-[rgb(var(--bn-line))]'
                                }`}
                              >
                                {pt}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-[rgb(var(--bn-muted))] mb-1">
                            Profile Picture
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                            className="w-full text-xs text-[rgb(var(--bn-text))]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[rgb(var(--bn-muted))] mb-1">Profile Banner</label>
                          <div className="mb-2 grid grid-cols-2 gap-2">
                            <button type="button" onClick={() => setProfileBannerMode('static')} className={`rounded-xl border px-3 py-2 text-xs font-bold ${profileBannerMode === 'static' ? 'border-[rgb(var(--bn-jade))] bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))]' : 'border-[rgb(var(--bn-line))] bg-black text-[rgb(var(--bn-text))]'}`}>Static Cover</button>
                            <button type="button" onClick={() => setProfileBannerMode('live')} className={`rounded-xl border px-3 py-2 text-xs font-bold ${profileBannerMode === 'live' ? 'border-[rgb(var(--bn-jade))] bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))]' : 'border-[rgb(var(--bn-line))] bg-black text-[rgb(var(--bn-text))]'}`}>Live Video</button>
                          </div>
                          {profileBannerMode === 'static' && <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} className="w-full text-xs text-[rgb(var(--bn-text))]" />}
                          {profileBannerMode === 'live' && <>
                            <input ref={profileBannerVideoInputRef} type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov" onChange={(e) => handleProfileBannerVideoSelect(e.target.files?.[0])} className="w-full text-xs text-[rgb(var(--bn-text))]" />
                            <p className="mt-1 text-[10px] text-[rgb(var(--bn-muted))]">Banner video: up to 15 seconds and 50 MB maximum by default. Video is saved to your BLIPNUVIA profile.</p>
                            {profileBannerVideoPreview && <div className="mt-3 overflow-hidden rounded-xl border border-[rgb(var(--bn-line))] bg-black"><video src={profileBannerVideoPreview} autoPlay loop muted playsInline preload="metadata" className="h-28 w-full object-cover" /><button type="button" onClick={() => { setProfileBannerVideo(null); setProfileBannerVideoPreview(''); setProfileBannerMode('static'); if (profileBannerVideoInputRef.current) profileBannerVideoInputRef.current.value = ''; }} className="w-full border-t border-[rgb(var(--bn-line))] px-3 py-2 text-left text-[10px] font-bold text-[rgb(var(--bn-jade))]">Remove video and use static cover</button></div>}
                            {profileBannerVideoError && <p role="alert" className="mt-2 text-[11px] text-[rgb(var(--bn-danger))]">{profileBannerVideoError}</p>}
                          </>}
                          <label className="mt-3 block text-[11px] font-bold text-[rgb(var(--bn-muted))] mb-1">Static Cover Photo</label>
                          {coverPreviewUrl && (
                            <div className="mt-3 space-y-3 rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3">
                              <div className="flex items-center justify-between gap-2.5">
                                <span className="text-[11px] font-extrabold text-[rgb(var(--bn-text))]">Adjust cover crop</span>
                                <button type="button" onClick={() => { setCoverCropZoom(1); setCoverCropX(50); setCoverCropY(50); }} className="text-[10px] font-bold text-[rgb(var(--bn-jade))]">Reset</button>
                              </div>
                              <div className="h-28 overflow-hidden rounded-xl border border-[rgb(var(--bn-line))] bg-black">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={coverPreviewUrl} alt="Cover crop preview" className="h-full w-full object-cover" style={{ objectPosition: `${coverCropX}% ${coverCropY}%`, transform: `scale(${coverCropZoom})` }} />
                              </div>
                              <label className="block text-[10px] font-semibold text-[rgb(var(--bn-text))]">Zoom · {coverCropZoom.toFixed(1)}×</label>
                              <input type="range" min="1" max="2.5" step="0.1" value={coverCropZoom} onChange={(e) => setCoverCropZoom(Number(e.target.value))} className="w-full accent-[rgb(var(--bn-jade))]" />
                              <label className="block text-[10px] font-semibold text-[rgb(var(--bn-text))]">Horizontal position</label>
                              <input type="range" min="0" max="100" value={coverCropX} onChange={(e) => setCoverCropX(Number(e.target.value))} className="w-full accent-[rgb(var(--bn-jade))]" />
                              <label className="block text-[10px] font-semibold text-[rgb(var(--bn-text))]">Vertical position</label>
                              <input type="range" min="0" max="100" value={coverCropY} onChange={(e) => setCoverCropY(Number(e.target.value))} className="w-full accent-[rgb(var(--bn-jade))]" />
                              <p className="text-[10px] leading-relaxed text-[rgb(var(--bn-muted))]">Preview the framing here. The adjusted crop is applied before your cover is uploaded.</p>
                            </div>
                          )}
                        </div>
                      </div>
                      <input
                        type="text"
                        value={editFullName}
                        onChange={(e) => setEditFullName(e.target.value)}
                        placeholder="Display Name / Business Name"
                        className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-sm text-[rgb(var(--bn-text))]"
                      />
                      <input
                        type="text"
                        value={editHandle}
                        onChange={(e) => setEditHandle(e.target.value)}
                        placeholder="Username (without @)"
                        className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-sm text-[rgb(var(--bn-text))]"
                      />
                      <textarea
                        rows={2}
                        value={editBio}
                        onChange={(e) => setEditBio(e.target.value)}
                        placeholder="Short Bio"
                        className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-sm text-[rgb(var(--bn-text))]"
                      />
                      <textarea
                        rows={2}
                        value={editAbout}
                        onChange={(e) => setEditAbout(e.target.value)}
                        placeholder="About section (services, background, or mission)"
                        className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-sm text-[rgb(var(--bn-text))]"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={editLocation}
                          onChange={(e) => setEditLocation(e.target.value)}
                          placeholder="Location (optional)"
                          className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                        />
                        <input
                          type="url"
                          value={editWebsite}
                          onChange={(e) => setEditWebsite(e.target.value)}
                          placeholder="Website or external link (https://...)"
                          className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={savingSettings}
                        className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold disabled:opacity-50"
                      >
                        {savingSettings ? 'Saving...' : 'Save Changes'}
                      </button>
                    </form>
                  )}
                </div>
              )}
              {activeSettingsSection === 'overview' && userId && (
                <section className="space-y-2 border-t border-[rgb(var(--bn-line))] pt-4">
                  <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">Account Management</h3>
                  <p className="text-xs text-[rgb(var(--bn-text))]">Manage access to your BlipNuvia account. Account deletion is permanent.</p>
                  <button type="button" onClick={() => setDeleteAccountOpen(true)}
                    className="rounded-full border border-red-500/60 px-4 py-2 text-xs font-bold text-[rgb(var(--bn-danger))]">
                    Delete Account
                  </button>
                </section>
              )}
              {activeSettingsSection === 'privacy' && (
                <div className="space-y-3 pt-2 border-t border-[rgb(var(--bn-line))] text-xs">
                  <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">B. Privacy</h3>
                  <ShieldSettings shield={shield} chats={conversations.map((c) => c.handle)} notify={showToast} />
                  <label className="flex items-center justify-between rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3.5">
                    <div>
                      <p className="font-bold text-[rgb(var(--bn-text))]">Private Account</p>
                      <p className="text-[11px] text-[rgb(var(--bn-muted))]">Only approved followers can see your posts</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={userSettings.isPrivateAccount}
                      onChange={(e) => updateUserSettings({ isPrivateAccount: e.target.checked })}
                      className="accent-[rgb(var(--bn-jade))] h-4 w-4"
                    />
                  </label>
                  <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-[rgb(var(--bn-text))]">Following List Visibility</p>
                      <p className="text-[11px] text-[rgb(var(--bn-muted))]">Who can see who you follow</p>
                    </div>
                    <select
                      value={userSettings.followingListVisibility}
                      onChange={(e) =>
                        updateUserSettings({
                          followingListVisibility: e.target.value as ListVisibilityOption,
                        })
                      }
                      className="rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] px-3 py-1.5 text-xs text-[rgb(var(--bn-text))]"
                    >
                      <option value="everyone">Everyone</option>
                      <option value="followers">Friends / Followers</option>
                      <option value="only_me">Only me</option>
                    </select>
                  </div>
                  <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-[rgb(var(--bn-text))]">Liked Posts Visibility</p>
                      <p className="text-[11px] text-[rgb(var(--bn-muted))]">Who can view your Liked tab</p>
                    </div>
                    <select
                      value={userSettings.likedPostsVisibility}
                      onChange={(e) =>
                        updateUserSettings({
                          likedPostsVisibility: e.target.value as LikedVisibilityOption,
                        })
                      }
                      className="rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] px-3 py-1.5 text-xs text-[rgb(var(--bn-text))]"
                    >
                      <option value="everyone">Everyone</option>
                      <option value="only_me">Only me</option>
                    </select>
                  </div>
                </div>
              )}
              {activeSettingsSection === 'content' && (
                <div className="space-y-3 pt-2 border-t border-[rgb(var(--bn-line))] text-xs">
                  <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">C. Content Preferences</h3>
                  <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3.5 space-y-2">
                    <p className="font-bold text-[rgb(var(--bn-text))]">Preferred Topics for For You</p>
                    <div className="flex flex-wrap gap-2">
                      {['Technology', 'Creativity', 'Community', 'Education', 'Business', 'Lifestyle'].map(
                        (topic) => {
                          const selected = userSettings.preferredTopics.includes(topic);
                          return (
                            <button
                              key={topic}
                              type="button"
                              onClick={() =>
                                updateUserSettings({
                                  preferredTopics: selected
                                    ? userSettings.preferredTopics.filter((t) => t !== topic)
                                    : [...userSettings.preferredTopics, topic],
                                })
                              }
                              className={`px-3 py-1 rounded-full font-bold ${
                                selected
                                  ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                                  : 'bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-muted))] border border-[rgb(var(--bn-line))]'
                              }`}
                            >
                              #{topic}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3.5 space-y-2">
                    <p className="font-bold text-[rgb(var(--bn-text))]">Filtered Keywords</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newMutedKeyword}
                        onChange={(e) => setNewMutedKeyword(e.target.value)}
                        placeholder="Hide posts containing word or #hashtag..."
                        className="flex-1 rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] px-3.5 py-1.5 text-xs text-[rgb(var(--bn-text))]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const kw = newMutedKeyword.trim();
                          if (!kw) return;
                          updateUserSettings({
                            mutedKeywords: Array.from(new Set([...userSettings.mutedKeywords, kw])),
                          });
                          setNewMutedKeyword('');
                        }}
                        className="px-3.5 py-1.5 rounded-full bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] font-bold"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}
              {activeSettingsSection !== 'overview' &&
                activeSettingsSection !== 'appearance' &&
                activeSettingsSection !== 'privacy' &&
                activeSettingsSection !== 'content' && (
                  <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 text-xs text-[rgb(var(--bn-text))] space-y-2">
                    <p className="font-bold text-[rgb(var(--bn-text))] capitalize">
                      {activeSettingsSection} Preferences
                    </p>
                    <p>
                      Your BlipNuvia preferences for {activeSettingsSection} are saved locally on this device.
                    </p>
                  </div>
                )}
              <div className="pt-3 border-t border-[rgb(var(--bn-line))] flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowSwitchAccountModal(true)}
                  className="px-4 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))] hover:border-[rgb(var(--bn-jade))]"
                >
                  Switch Account
                </button>
                {userId && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="px-4 py-2 rounded-full bg-[rgb(var(--bn-jade)/0.15)] border border-[rgb(var(--bn-jade)/0.35)] text-xs font-bold text-[rgb(var(--bn-jade))]"
                  >
                    Log Out
                  </button>
                )}
              </div>
            </div>
          )}
          {/* INBOX SCREEN */}
          {screen === 'inbox' && (
            <div id="blip-shield-zone" data-shield={shield.on ? 'on' : 'off'} className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-y-auto bg-[rgb(var(--bn-bg))] px-0 pt-[max(env(safe-area-inset-top),0.75rem)] pb-[max(env(safe-area-inset-bottom),0.75rem)]">
              <style>{SHIELD_CSS}</style>
              {shield.cover && <div className="fixed inset-0 z-[90] bg-[rgb(var(--bn-bg))]" />}
              {shield.alert && (
                <div role="alertdialog" className="fixed inset-x-4 top-24 z-[80] rounded-2xl border border-[rgb(var(--bn-jade))] bg-[rgb(var(--bn-card))] p-4 text-sm font-bold text-[rgb(var(--bn-text))] shadow-xl">
                  Someone may be looking. Keep shield on?
                  <div className="mt-3 flex gap-2 text-xs"><button type="button" onClick={shield.keepOn} className="rounded-full bg-[rgb(var(--bn-jade))] px-4 py-2 text-[rgb(var(--bn-on-jade))]">Keep on</button><button type="button" onClick={shield.show} className="rounded-full border border-[rgb(var(--bn-line))] px-4 py-2">Show messages</button></div>
                </div>
              )}
              <div className="sticky top-0 z-20 mx-0 flex items-center justify-between gap-3 border-b border-[rgb(var(--bn-jade)/0.2)] bg-[rgb(var(--bn-bg)/0.94)] px-4 py-3 backdrop-blur-2xl">
                <div className="flex min-w-0 items-center gap-2.5">
                  <BlipNuviaOrbitalBLogo iconOnly size={36} />
                  <span className="min-w-0"><span className="block text-base font-extrabold tracking-tight text-[rgb(var(--bn-text))]">{inboxSection === 'contacts' ? 'Blip Space' : inboxSection === 'calls' ? 'Voice Calls' : inboxSection === 'video' ? 'Video Calls' : 'Messages'}</span><span className="block text-[9px] font-semibold tracking-[0.08em] text-[rgb(var(--bn-jade))]">Connect • Belong</span></span>
                </div>
                {!activeConversationHandle ? (
                  <div className="flex items-center gap-2">
                    <button type="button" aria-label={inboxSection === 'contacts' ? 'Create group' : 'Compose new message'} onClick={() => {
                      if (inboxSection === 'contacts') {
                        setShowCreateMenu(true);
                      } else if (inboxSection === 'chats') {
                        setChatComposerQuery('');
                        setShowChatComposer(true);
                      } else {
                        setInboxSection('contacts');
                        setBlipSpaceSearchQuery('');
                      }
                    }} className="flex h-10 w-10 items-center justify-center rounded-full bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] shadow-[0_0_16px_rgb(var(--bn-jade)/0.22)]">{inboxSection === 'contacts' ? <UserPlus size={19} /> : <Pencil size={18} />}</button>
                    {(inboxSection === 'chats' || inboxSection === 'contacts') && <ShieldButton shield={shield} />}
                    <button type="button" aria-label="Inbox options" onClick={() => inboxSection === 'contacts' ? setShowBlipSpaceManagementMenu((value) => !value) : setShowChatThreeDotMenu((value) => !value)} className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-text))]"><MoreVertical size={18} /></button>
                  </div>
                ) : <button type="button" onClick={() => { setActiveConversationHandle(''); setShowChatThreeDotMenu(false); setShowWallpaperPicker(false); }} className="rounded-full border border-[rgb(var(--bn-jade)/0.4)] px-3 py-2 text-xs font-bold text-[rgb(var(--bn-jade))]">← Inbox</button>}
              </div>
              {!activeConversationHandle && userId && (
                <nav aria-label="Inbox sections" className="fixed bottom-[calc(5.45rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex h-[66px] w-[min(74vw,420px)] -translate-x-1/2 items-center justify-between gap-0.5 rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-bg)/0.56)] px-2 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.32),0_0_18px_rgb(var(--bn-jade)/0.08)] backdrop-blur-xl md:bottom-5">
                  {([{ id: 'chats', label: 'Messages', Icon: MessageCircle }, { id: 'contacts', label: 'Blip Space', Icon: Users }, { id: 'calls', label: 'Voice Calls', Icon: Phone }, { id: 'video', label: 'Video Calls', Icon: Video }] as const).map(({ id, label, Icon }) => {
                    const active = inboxSection === id;
                    return (
                      <button key={id} type="button" onClick={() => { setInboxSection(id); setInboxSearchQuery(''); setShowInboxSearch(false); }} aria-label={label} aria-current={active ? 'page' : undefined} className={`relative flex h-10 min-w-0 items-center justify-center rounded-full transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--bn-jade))] ${active ? 'gap-1.5 bg-[rgb(var(--bn-jade)/0.15)] px-2 text-[rgb(var(--bn-jade))] shadow-[inset_0_0_0_1px_rgb(var(--bn-jade)/0.28),0_0_14px_rgb(var(--bn-jade)/0.12)]' : 'w-9 px-0 text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.06)] hover:text-[rgb(var(--bn-text))]'}`}>
                        <Icon size={19} strokeWidth={active ? 2.3 : 1.9} />
                        {active && <span className="whitespace-nowrap text-[10px] font-bold">{label}</span>}
                      </button>
                    );
                  })}
                </nav>
              )}
              {!userId ? (
                <div className="text-center py-6 space-y-2">
                  <p className="text-xs text-[rgb(var(--bn-text))]">Sign in to view and send messages.</p>
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold"
                  >
                    Sign In
                  </button>
                </div>
              ) : !activeConversationHandle ? (
                <>
                  {inboxSection === 'contacts' ? (
                    <section className="mx-auto min-h-0 w-full max-w-3xl flex-1 space-y-4 overflow-y-auto px-4 pb-36 pt-4 sm:px-6">
                      <div className="relative">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[rgb(var(--bn-muted))]" />
                        <input value={blipSpaceSearchQuery} onChange={(event) => setBlipSpaceSearchQuery(event.target.value)} placeholder="Search people or contacts..." aria-label="Search Blip Space contacts" className="w-full rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-card)/0.9)] py-2.5 pl-10 pr-11 text-[13px] text-[rgb(var(--bn-text))] outline-none transition duration-200 focus:border-[rgb(var(--bn-jade))] focus:shadow-[0_0_18px_rgb(var(--bn-jade)/0.16)] sm:py-3 sm:text-sm" />
                        {blipSpaceSearchQuery ? (
                          <button
                            type="button"
                            aria-label="Clear people search"
                            onClick={() => setBlipSpaceSearchQuery('')}
                            className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[rgb(var(--bn-jade))] hover:bg-[rgb(var(--bn-jade)/0.1)]"
                          >
                            <X size={15} />
                          </button>
                        ) : null}
                      </div>
                      <div className="flex w-full items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
                        {([{id:'all',label:'All'},{id:'blipnuvia',label:'BLIPNUVIA'},{id:'phone',label:'Phone Contacts'},{id:'favourites',label:'Favourites'}] as const).map((item) => <button key={item.id} type="button" onClick={() => setBlipSpaceFilter(item.id)} className={`shrink-0 rounded-full px-3.5 py-2.5 text-[11px] font-bold transition ${blipSpaceFilter === item.id ? 'bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]' : 'bg-[rgb(var(--bn-soft))] text-[rgb(var(--bn-text))] hover:text-[rgb(var(--bn-text))]'}`}>{item.label}</button>)}
                      </div>
                      <div className="divide-y divide-[rgb(var(--bn-card))]">
                        {profiles.filter((person) => (blipSpaceFilter === 'all' || blipSpaceFilter === 'blipnuvia') && person.id !== userId && `${person.full_name || ''} ${person.handle || ''}`.toLowerCase().includes(blipSpaceSearchQuery.trim().toLowerCase())).map((person) => (
                          <div key={person.id} className="flex items-center gap-3 py-3">
                            <button type="button" onClick={() => openAvatarQuickActions(person.id)} aria-label={`Quick actions for ${person.full_name || person.handle || 'user'}`} className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-soft))] text-xs font-bold text-[rgb(var(--bn-text))]">
                              {person.avatar_url ? <img src={person.avatar_url} alt="" className="h-full w-full object-cover" /> : getInitials(person.full_name, person.handle)}
                            </button>
                            <button type="button" onClick={() => openUserProfile(person.id)} className="min-w-0 flex-1 text-left">
                              <p className="truncate text-sm font-bold text-[rgb(var(--bn-text))]">{person.full_name || person.handle || 'BLIPNUVIA user'}</p>
                              <p className="truncate text-[11px] text-[rgb(var(--bn-muted))]">@{person.handle || 'username'}</p>
                            </button>
                            <button type="button" disabled={!person.handle} onClick={() => { if (!person.handle) return; setInboxSection('chats'); setActiveConversationHandle(person.handle); setMsgRecipientHandle(person.handle); setShowChatComposer(false); }} className="shrink-0 rounded-full bg-[rgb(var(--bn-jade))] px-3.5 py-2 text-[10px] font-extrabold text-[rgb(var(--bn-on-jade))] transition hover:bg-[rgb(var(--bn-jade))] disabled:cursor-not-allowed disabled:opacity-40">Message</button>
                          </div>
                        ))}
                        {savedLocalContacts.filter((contact) => blipSpaceFilter === 'all' || blipSpaceFilter === 'phone').filter((contact) => `${contact.firstName} ${contact.lastName} ${contact.phone} ${contact.username}`.toLowerCase().includes(blipSpaceSearchQuery.trim().toLowerCase())).map((contact) => <div key={contact.id} className="flex items-center gap-3 py-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-soft))] text-[rgb(var(--bn-jade))]"><UserRound size={19}/></span><span className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-[rgb(var(--bn-text))]">{contact.firstName} {contact.lastName}</p><p className="truncate text-[11px] text-[rgb(var(--bn-muted))]">{contact.username ? `@${contact.username}` : contact.phone}</p></span><button type="button" onClick={() => { if (contact.username) { setInboxSection('chats'); setActiveConversationHandle(contact.username); setMsgRecipientHandle(contact.username); setShowChatComposer(false); } else showToast('This phone contact is saved. BLIPNUVIA account matching and invitations will be enabled after secure phone verification is connected.'); }} className="shrink-0 rounded-full border border-[rgb(var(--bn-jade)/0.4)] px-3.5 py-2 text-[10px] font-extrabold text-[rgb(var(--bn-jade))]">{contact.username ? 'Message' : 'Invite'}</button></div>)}
                        {blipSpaceSearchQuery.trim().length > 0 &&
                          profiles.filter((person) => person.id !== userId &&
                            (blipSpaceFilter === 'all' || blipSpaceFilter === 'blipnuvia') &&
                            `${person.full_name || ''} ${person.handle || ''}`.toLowerCase().includes(blipSpaceSearchQuery.trim().toLowerCase())).length === 0 &&
                          savedLocalContacts.filter((contact) => blipSpaceFilter === 'all' || blipSpaceFilter === 'phone')
                            .filter((contact) => `${contact.firstName} ${contact.lastName} ${contact.phone} ${contact.username}`.toLowerCase().includes(blipSpaceSearchQuery.trim().toLowerCase())).length === 0 && (
                          <div className="py-12 text-center"><Users size={25} className="mx-auto text-[rgb(var(--bn-jade))]" /><p className="mt-3 text-sm font-bold text-[rgb(var(--bn-text))]">No matching people</p><p className="mt-1 text-xs text-[rgb(var(--bn-muted))]">Try another name or username.</p></div>
                        )}
                      </div>
                      <button type="button" aria-label="Create or connect" onClick={() => setShowCreateMenu(true)} className="fixed right-5 bottom-[calc(28vh+env(safe-area-inset-bottom))] z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] shadow-[0_8px_24px_rgb(var(--bn-jade)/0.22)] transition hover:scale-105 active:scale-95 md:bottom-24"><UserPlus size={24} strokeWidth={2.4} /></button>
                    </section>
                  ) : inboxSection === 'calls' ? (
                    <section className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-3 overflow-y-auto px-4 pb-36 pt-4 sm:px-6">
                      <h2 className="px-1 text-sm font-extrabold text-[rgb(var(--bn-text))]">Audio call history</h2>
                      {callHistory.filter((call) => call.call_type === 'audio').length ? callHistory.filter((call) => call.call_type === 'audio').map((call) => {
                        const otherId = call.caller_id === userId ? call.callee_id : call.caller_id;
                        const other = profileMap[otherId];
                        const incoming = call.callee_id === userId;
                        return <article key={call.id} className="flex items-center gap-3 rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[rgb(var(--bn-jade)/0.1)] text-[rgb(var(--bn-jade))]"><Phone size={18}/></span>
                          <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-[rgb(var(--bn-text))]">{other?.full_name || (other?.handle ? `@${other.handle}` : 'BLIPNUVIA user')}</p><p className="text-[10px] text-[rgb(var(--bn-muted))]">{incoming ? 'Incoming' : 'Outgoing'} · {call.status} · {call.created_at ? new Date(call.created_at).toLocaleString() : ''}</p></div>
                          {call.status === 'ringing' && call.callee_id === userId && <button type="button" onClick={() => void acceptCall(call)} className="rounded-full bg-[rgb(var(--bn-jade))] px-3 py-2 text-[10px] font-bold text-[rgb(var(--bn-on-jade))]">Answer</button>}
                        </article>;
                      }) : <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center"><span className="flex h-16 w-16 items-center justify-center rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-jade)/0.1)] text-[rgb(var(--bn-jade))]"><Phone size={27}/></span><h2 className="text-base font-extrabold text-[rgb(var(--bn-text))]">No audio calls yet</h2><p className="max-w-sm text-xs text-[rgb(var(--bn-muted))]">Your incoming and outgoing audio calls will appear here.</p><button type="button" onClick={() => { setInboxSection('contacts'); setInboxSearchQuery(''); }} className="rounded-full border border-[rgb(var(--bn-jade)/0.4)] px-4 py-2 text-[11px] font-bold text-[rgb(var(--bn-jade))]">Find someone</button></div>}
                    </section>
                  ) : inboxSection === 'video' ? (
                    <section className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-3 overflow-y-auto px-4 pb-36 pt-4 sm:px-6">
                      <h2 className="px-1 text-sm font-extrabold text-[rgb(var(--bn-text))]">Video call history</h2>
                      {callHistory.filter((call) => call.call_type === 'video').length ? callHistory.filter((call) => call.call_type === 'video').map((call) => {
                        const otherId = call.caller_id === userId ? call.callee_id : call.caller_id;
                        const other = profileMap[otherId];
                        const incoming = call.callee_id === userId;
                        return <article key={call.id} className="flex items-center gap-3 rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[rgb(var(--bn-jade)/0.1)] text-[rgb(var(--bn-jade))]"><Video size={18}/></span>
                          <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-[rgb(var(--bn-text))]">{other?.full_name || (other?.handle ? `@${other.handle}` : 'BLIPNUVIA user')}</p><p className="text-[10px] text-[rgb(var(--bn-muted))]">{incoming ? 'Incoming' : 'Outgoing'} · {call.status} · {call.created_at ? new Date(call.created_at).toLocaleString() : ''}</p></div>
                          {call.status === 'ringing' && call.callee_id === userId && <button type="button" onClick={() => void acceptCall(call)} className="rounded-full bg-[rgb(var(--bn-jade))] px-3 py-2 text-[10px] font-bold text-[rgb(var(--bn-on-jade))]">Answer</button>}
                        </article>;
                      }) : <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center"><span className="flex h-16 w-16 items-center justify-center rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-jade)/0.1)] text-[rgb(var(--bn-jade))]"><Video size={27}/></span><h2 className="text-base font-extrabold text-[rgb(var(--bn-text))]">No video calls yet</h2><p className="max-w-sm text-xs text-[rgb(var(--bn-muted))]">Your incoming and outgoing video calls will appear here.</p><button type="button" onClick={() => { setInboxSection('contacts'); setInboxSearchQuery(''); }} className="rounded-full border border-[rgb(var(--bn-jade)/0.4)] px-4 py-2 text-[11px] font-bold text-[rgb(var(--bn-jade))]">Choose a contact</button></div>}
                    </section>
                  ) : (
                    <section className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-3 overflow-y-auto px-4 pb-36 pt-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <h1 className="text-[30px] font-bold leading-none text-[rgb(var(--bn-text))]">Chats</h1>
                        <button type="button" aria-label="Search chats" onClick={() => { if (showChatSearch) setChatsSearchQuery(''); setShowChatSearch(!showChatSearch); }} className="p-1 text-[rgb(var(--bn-text))]"><Search size={24} /></button>
                      </div>
                      {showChatSearch && <div className="relative">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[rgb(var(--bn-muted))]" />
                        <input value={chatsSearchQuery} onChange={(event) => setChatsSearchQuery(event.target.value)} placeholder="Search conversations or messages..." aria-label="Search conversations or messages" className="w-full rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-card)/0.9)] py-2.5 pl-11 pr-11 text-[13px] text-[rgb(var(--bn-text))] outline-none transition duration-200 focus:border-[rgb(var(--bn-jade))] focus:shadow-[0_0_18px_rgb(var(--bn-jade)/0.16)] sm:py-3 sm:text-sm" />
                        {chatsSearchQuery && <button type="button" aria-label="Clear conversation search" onClick={() => setChatsSearchQuery('')} className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[rgb(var(--bn-jade))] hover:bg-[rgb(var(--bn-jade)/0.1)]"><X size={15}/></button>}
                      </div>}
                      <div className="flex items-center gap-3">
                        <div data-no-main-swipe role="tablist" aria-label="Conversation filters" className="flex min-w-0 flex-1 gap-5 overflow-x-auto [scrollbar-width:none]">
                          {(['all', 'personal', 'groups', 'unanswered', 'unread', 'starred', 'archived', 'favourites'] as const).map((filter) => <button key={filter} type="button" role="tab" aria-selected={conversationFilter === filter} onClick={() => setConversationFilter(filter)} className={`shrink-0 text-[17px] font-semibold capitalize text-[rgb(var(--bn-text))] ${conversationFilter === filter ? '' : 'opacity-35'}`}>{filter}</button>)}
                        </div>
                        <button type="button" aria-label="Create" onClick={() => setShowCreateMenu(true)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgb(var(--bn-text))] text-[rgb(var(--bn-bg))]"><Plus size={18} /></button>
                      </div>
                      {conversationFilter === 'all' && conversations.length > 0 && (
                        <div data-no-main-swipe className="flex shrink-0 gap-2 overflow-x-auto py-1 [scrollbar-width:none]">
                          {inboxConversations.filter((c) => !archivedChats.includes(c.handle)).slice(0, 8).map((c) => {
                            const partner = handleToProfileMap[c.handle];
                            const unread = messages.filter((m) => !m.read_at && m.sender_id !== userId && (profileMap[m.sender_id]?.handle || '').toLowerCase() === c.handle && m.recipient_handle.toLowerCase() === (currentUserProfile?.handle || '').toLowerCase()).length;
                            return (
                              <button key={c.handle} type="button" aria-label={`Open chat with ${partner?.full_name || c.handle}`} onClick={() => { setActiveConversationHandle(c.handle); setMsgRecipientHandle(c.handle); }} className={`relative flex h-[68px] w-[118px] shrink-0 items-center justify-center rounded-full border-2 ${unread ? 'border-[#5CF2C8]' : 'border-[rgb(var(--bn-line))]'}`}>
                                {[partner, currentUserProfile].map((p, i) => <span key={i} className={`flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[rgb(var(--bn-soft))] text-xs font-bold text-[rgb(var(--bn-text))] ${i ? '-ml-2' : ''}`}>{p?.avatar_url ? <img src={p.avatar_url} alt="" className="h-full w-full object-cover" /> : getInitials(p?.full_name, p?.handle)}</span>)}
                                {unread > 0 && <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">{unread > 99 ? '99+' : unread}</span>}
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {userId && <CommunityInvites userId={userId} notify={showToast} />}
                      {conversationFilter === 'groups' && communities.filter((c) => joinedCommunityIds.has(c.id)).map((c) => <button key={c.id} type="button" onClick={() => openCommunityDetail(c.id)} className="rounded-2xl bg-[rgb(var(--bn-card))] p-4 text-left text-sm font-bold text-[rgb(var(--bn-text))]">{c.name}<span className="block text-[11px] font-normal text-[rgb(var(--bn-muted))]">{c.category}</span></button>)}
                      {userId && !chatsUnlocked && chatSettings.some((c) => c.locked) && <button type="button" onClick={async () => { if (await checkPin(userId)) setChatsUnlocked(true); else showToast('Wrong PIN.'); }} className="shrink-0 rounded-2xl border border-[rgb(var(--bn-line))] p-3 text-left text-sm font-bold text-[rgb(var(--bn-text))]">Locked chats ({chatSettings.filter((c) => c.locked).length})</button>}
                      {requestConversations.length > 0 && (
                        <div className="shrink-0 rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-text))]">
                          <button type="button" aria-expanded={showRequests} onClick={() => setShowRequests(!showRequests)} className="flex w-full items-center justify-between p-3 text-sm font-bold">Requests<span className="rounded-full bg-[rgb(var(--bn-jade))] px-2 text-[11px] text-[rgb(var(--bn-on-jade))]">{requestConversations.length}</span></button>
                          {showRequests && requestConversations.map((c) => {
                            const p = handleToProfileMap[c.handle];
                            return (
                              <div key={c.handle} className="border-t border-[rgb(var(--bn-line))] p-3">
                                <button type="button" onClick={() => { setActiveConversationHandle(c.handle); setMsgRecipientHandle(c.handle); }} className="block w-full text-left">
                                  <span className="block text-[13px] font-bold">{p?.full_name || `@${c.handle}`}</span>
                                  <span className="block truncate text-[11px] text-[rgb(var(--bn-muted))]">{c.lastMsg.body}</span>
                                </button>
                                {p && <div className="mt-2 flex gap-2 text-xs font-bold">
                                  <button type="button" onClick={() => void answerRequest(p.id, 'accepted')} className="rounded-full bg-[rgb(var(--bn-jade))] px-4 py-1.5 text-[rgb(var(--bn-on-jade))]">Accept</button>
                                  <button type="button" onClick={() => void answerRequest(p.id, 'deleted')} className="rounded-full border border-[rgb(var(--bn-line))] px-4 py-1.5">Delete</button>
                                  <button type="button" onClick={() => void blockSender(p.id)} className="rounded-full px-4 py-1.5 text-red-500">Block</button>
                                </div>}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      <div className="divide-y divide-[rgb(var(--bn-card))]">
                        {filteredConversations.length === 0 ? (
                          <div className="empty-state-message px-5 py-12 text-center text-sm text-[rgb(var(--bn-muted))]">
                            No conversations yet.
                          </div>
                        ) : (
                          filteredConversations.map((conv) => {
                            const partner = handleToProfileMap[conv.handle];
                            const unreadCount = messages.filter((message) => (profileMap[message.sender_id]?.handle || '').toLowerCase() === conv.handle.toLowerCase() && message.recipient_handle.toLowerCase() === (currentUserProfile?.handle || '').toLowerCase() && !message.read_at).length;
                            const isPinned = pinnedChats.includes(conv.handle);
                            const isMuted = mutedMessageChats.includes(conv.handle);
                            const lastMessageIsMine = conv.lastMsg.sender_id === userId;
                            return (
                              <div key={conv.handle} className="flex items-center gap-2 py-3 transition-colors hover:bg-[rgb(var(--bn-text)/0.025)]">
                                <button type="button" onClick={() => { setActiveConversationHandle(conv.handle); setMsgRecipientHandle(conv.handle); }} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                                  <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-soft))] text-xs font-extrabold text-[rgb(var(--bn-text))]">
                                    {partner?.avatar_url ? <img src={partner.avatar_url} alt="" className="h-full w-full object-cover" /> : getInitials(partner?.full_name, conv.handle)}
                                    {canSeeOnlineStatus(partner?.id || '') && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-jade))]" />}
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="flex min-w-0 items-center gap-1.5"><span className="truncate text-[13px] font-bold text-[rgb(var(--bn-text))]">{partner?.full_name || `@${conv.handle}`}</span>{isPinned && <span title="Pinned conversation" className="shrink-0 text-[10px] text-[rgb(var(--bn-jade))]">📌</span>}{isMuted && <span title="Muted conversation" className="shrink-0 text-[9px] text-[rgb(var(--bn-muted))]">Muted</span>}</span>
                                    <span className="mt-1 block truncate text-[11px] text-[rgb(var(--bn-muted))]">{conv.lastMsg.body || (conv.lastMsg.media_url ? 'Shared an attachment' : 'Message')}</span>
                                  </span>
                                  <span className="flex shrink-0 flex-col items-end gap-1.5">
                                    <span className="text-[9px] text-[rgb(var(--bn-muted))]">{formatTimeAgo(conv.lastMsg.created_at)}</span>
                                    {unreadCount > 0 ? <span className="flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[rgb(var(--bn-jade))] px-1 text-[9px] font-black text-[rgb(var(--bn-on-jade))]">{unreadCount > 99 ? '99+' : unreadCount}</span> : lastMessageIsMine && <span className="text-[9px] text-[rgb(var(--bn-jade))]">{conv.lastMsg.read_at ? 'Read ✓✓' : conv.lastMsg.delivered_at ? 'Delivered ✓' : 'Sent ✓'}</span>}
                                  </span>
                                </button>
                                <button type="button" aria-label={starredChats.includes(conv.handle) ? 'Unstar conversation' : 'Star conversation'} onClick={() => setStarredChats((current) => { const next = current.includes(conv.handle) ? current.filter((handle) => handle !== conv.handle) : [...current, conv.handle]; persistChatPrefs({ starredChats: next }); return next; })} className={`shrink-0 rounded-full px-1.5 py-2 text-base ${starredChats.includes(conv.handle) ? 'text-[rgb(var(--bn-jade))]' : 'text-[rgb(var(--bn-muted))]'}`}>{starredChats.includes(conv.handle) ? '★' : '☆'}</button>
                                <button type="button" aria-label={favouriteChats.includes(conv.handle) ? 'Remove from favourites' : 'Add to favourites'} onClick={() => setFavouriteChats((current) => { const next = current.includes(conv.handle) ? current.filter((handle) => handle !== conv.handle) : [...current, conv.handle]; persistChatPrefs({ favouriteChats: next }); return next; })} className={`shrink-0 rounded-full px-1.5 py-2 text-xs ${favouriteChats.includes(conv.handle) ? 'text-[rgb(var(--bn-jade))]' : 'text-[rgb(var(--bn-muted))]'}`}>♥</button>
                                <button type="button" aria-label={archivedChats.includes(conv.handle) ? 'Unarchive conversation' : 'Archive conversation'} onClick={() => setArchivedChats((current) => { const next = current.includes(conv.handle) ? current.filter((handle) => handle !== conv.handle) : [...current, conv.handle]; persistChatPrefs({ archivedChats: next }); return next; })} className="shrink-0 rounded-full px-1.5 py-2 text-[10px] text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-jade))]">{archivedChats.includes(conv.handle) ? '↩' : 'Archive'}</button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    {conversationFilter === 'all' && !chatsSearchQuery && (() => {
                        const people = profiles.filter((p) => p.id !== userId && !followingIds.has(p.id))
                          .map((p) => ({ p, mutual: follows.filter((f) => f.following_id === p.id && followingIds.has(f.follower_id)).length }))
                          .sort((x, y) => y.mutual - x.mutual).slice(0, 8);
                        const weekAgo = Date.now() - 7 * 86400000;
                        const active = communities.filter((c) => !c.is_private && !c.is_adult_only)
                          .map((c) => ({ c, recent: visiblePosts.filter((post) => post.community_id === c.id && new Date(post.created_at).getTime() > weekAgo) }))
                          .sort((x, y) => y.recent.length - x.recent.length);
                        const featured = active[0]?.recent.length ? active[0] : null;
                        const featuredImage = featured?.recent.find((post) => post.type !== 'video' && post.media_url)?.media_url;
                        const heading = (title: string, sub: string) => <div className="pt-3 text-[rgb(var(--bn-text))]"><h2 className="text-[28px] font-bold leading-tight">{title}</h2><p className="text-sm text-[rgb(var(--bn-muted))]">{sub}</p></div>;
                        return (
                          <>
                            {people.length > 0 && heading('People', "Friends' recommendations")}
                            <div data-no-main-swipe className="flex shrink-0 gap-2.5 overflow-x-auto [scrollbar-width:none]">
                              {people.map(({ p }) => {
                                const theirs = visiblePosts.filter((post) => (post.author_id || post.user_id) === p.id);
                                const image = theirs.find((post) => post.type !== 'video' && post.media_url)?.media_url || p.cover_url || p.avatar_url;
                                return (
                                  <div key={p.id} className="relative h-[250px] w-48 shrink-0 overflow-hidden rounded-[20px] bg-[#0F2A24] text-white">
                                    <button type="button" aria-label={`Open ${p.full_name || p.handle}`} onClick={() => openUserProfile(p.id)} className="absolute inset-0">{image && <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />}<span className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" /></button>
                                    <div className="absolute inset-x-2 top-2 flex items-center gap-1.5 rounded-full bg-black/35 p-1 backdrop-blur-md">
                                      <span className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-white/20">{p.avatar_url && <img src={p.avatar_url} alt="" className="h-full w-full object-cover" />}</span>
                                      <span className="min-w-0 flex-1 text-[11px] font-bold leading-tight"><span className="block truncate">{p.full_name || p.handle}</span><span className="block truncate text-[8px] uppercase opacity-70">{p.profile_type || 'Personal'}</span></span>
                                      <button type="button" onClick={() => handleToggleFollow(p.id)} className="rounded-full bg-black/70 px-2 py-1.5 text-[9px] font-bold">FOLLOW</button>
                                    </div>
                                    <div className="pointer-events-none absolute inset-x-3 bottom-3">
                                      <p className="line-clamp-2 text-base font-bold leading-tight">{theirs[0]?.title || theirs[0]?.body || p.bio || ''}</p>
                                      <p className="mt-2 flex items-center gap-3 text-[11px]"><span className="flex items-center gap-1"><Users size={12} />{follows.filter((f) => f.following_id === p.id).length}</span><span className="flex items-center gap-1"><FileText size={12} />{theirs.length} posts</span></p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                            {active.length > 0 && heading('Communities', 'Popular chat rooms')}
                            <div data-no-main-swipe className="flex shrink-0 gap-2.5 overflow-x-auto [scrollbar-width:none]">
                              {active.slice(0, 10).map(({ c }) => (
                                <button key={c.id} type="button" onClick={() => openCommunityDetail(c.id)} className="w-[90px] shrink-0 text-left text-xs text-[rgb(var(--bn-text))]">
                                  <span className="grid h-[90px] w-[90px] grid-cols-2 gap-1 rounded-[22px] bg-[rgb(var(--bn-card))] p-1.5">
                                    <span className="flex items-center justify-center rounded-full bg-[rgb(var(--bn-soft))]"><Users size={16} /></span>
                                    {communityMembers.filter((m) => m.community_id === c.id && profileMap[m.user_id]?.avatar_url).slice(0, 3).map((m) => <img key={m.id} src={profileMap[m.user_id]!.avatar_url!} alt="" className="h-full w-full rounded-full object-cover" />)}
                                  </span>
                                  <span className="mt-1 block truncate">{c.name}</span>
                                </button>
                              ))}
                            </div>
                            {featured && (
                              <button type="button" onClick={() => openCommunityDetail(featured.c.id)} className="flex min-h-36 shrink-0 overflow-hidden rounded-[22px] bg-[rgb(var(--bn-card))] text-left text-[rgb(var(--bn-text))]">
                                <span className="flex-1 self-center p-4 text-lg font-bold leading-snug">{featured.c.name}: {featured.recent.length} new {featured.recent.length === 1 ? 'post' : 'posts'} this week</span>
                                {featuredImage && <img src={featuredImage} alt="" loading="lazy" className="w-2/5 object-cover" />}
                              </button>
                            )}
                          </>
                        );
                      })()}
                    </section>
                  )}
                </>
              ) : (
                /* Active Chat Thread */
                <div className="flex min-h-0 flex-1 flex-col gap-3">
                  <div className="sticky top-0 z-20 -mx-3 flex shrink-0 items-center gap-3 border-b border-[rgb(var(--bn-jade)/0.2)] bg-[rgb(var(--bn-bg)/0.96)] px-3 py-3 backdrop-blur-2xl">
                    <button type="button" onClick={() => { setActiveConversationHandle(''); setShowChatThreeDotMenu(false); setShowWallpaperPicker(false); }} aria-label="Back to inbox" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgb(var(--bn-line))] text-lg text-[rgb(var(--bn-jade))]">←</button>
                    <button type="button" onClick={() => { const partner = handleToProfileMap[activeConversationHandle.toLowerCase()]; if (partner) openUserProfile(partner.id); }} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[rgb(var(--bn-jade)/0.5)] bg-[rgb(var(--bn-soft))] text-xs font-extrabold text-[rgb(var(--bn-text))]">
                        {handleToProfileMap[activeConversationHandle.toLowerCase()]?.avatar_url ? <img src={handleToProfileMap[activeConversationHandle.toLowerCase()]!.avatar_url!} alt="" className="h-full w-full object-cover" /> : getInitials(handleToProfileMap[activeConversationHandle.toLowerCase()]?.full_name, activeConversationHandle)}
                      </span>
                      <span className="min-w-0"><span className="block truncate text-sm font-extrabold text-[rgb(var(--bn-text))]">{handleToProfileMap[activeConversationHandle.toLowerCase()]?.full_name || `@${activeConversationHandle}`}</span><span className="block truncate text-[10px] text-[rgb(var(--bn-muted))]">@{activeConversationHandle} · Direct message</span></span>
                    </button>
                    <button type="button" aria-label="Voice call" onClick={() => { const partner = handleToProfileMap[activeConversationHandle.toLowerCase()]; if (partner?.id) void startCall(partner.id, 'audio'); else showToast('This contact is not available for calling.'); }} className="rounded-full p-2 text-[rgb(var(--bn-jade))]"><Phone size={18} /></button>
                    <button type="button" aria-label="Video call" onClick={() => { const partner = handleToProfileMap[activeConversationHandle.toLowerCase()]; if (partner?.id) void startCall(partner.id, 'video'); else showToast('This contact is not available for calling.'); }} className="rounded-full p-2 text-[rgb(var(--bn-jade))]"><Video size={18} /></button>
                    <button type="button" onClick={() => setContactInfoFor(handleToProfileMap[(activeConversationHandle || '').toLowerCase()]?.id || null)} className="shrink-0 rounded-full border border-[rgb(var(--bn-line))] px-3 py-2 text-[11px] font-bold text-[rgb(var(--bn-text))]">Info</button>
                    <ShieldButton shield={shield} />
                    <button type="button" aria-label="Conversation options" onClick={() => setShowChatThreeDotMenu((value) => !value)} className="rounded-full p-2 text-[rgb(var(--bn-text))]"><MoreVertical size={18} /></button>
                  </div>
                  <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain p-3 rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))]">
                    {activeThreadMessages.length === 0 ? (
                      <p className="text-xs text-[rgb(var(--bn-muted))] text-center py-6">
                        Say hello to @{activeConversationHandle}!
                      </p>
                    ) : (
                      activeThreadMessages.map((m) => {
                        const mine = m.sender_id === userId;
                        return (
                          <div
                            key={m.id}
                            className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-xs ${
                                mine
                                  ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                                  : 'bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))]'
                              }`}
                            >
                              {m.media_url && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={m.media_url}
                                  alt="Attachment"
                                  className="max-h-40 rounded-xl mb-1.5 object-cover"
                                />
                              )}
                              {messageEditId === m.id ? (
                                <div className="space-y-2">
                                  <textarea value={messageEditBody} onChange={(event) => setMessageEditBody(event.target.value)} className="w-full rounded-lg bg-black/20 p-2 text-xs" />
                                  <div className="flex gap-2"><button type="button" onClick={() => handleEditMessage(m)} className="font-bold">Save</button><button type="button" onClick={() => setMessageEditId(null)}>Cancel</button></div>
                                </div>
                              ) : <p>{m.body}</p>}
                              {m.edited_at && <p className="mt-1 text-[9px] opacity-70">(edited)</p>}
                              <div className="mt-2 flex flex-wrap items-center gap-2 text-[9px] opacity-75">
                                <button type="button" onClick={() => handleCopyMessage(m)}>Copy</button>
                                {mine && <><button type="button" onClick={() => { setMessageEditId(m.id); setMessageEditBody(m.body); }}>Edit</button><button type="button" onClick={() => handleDeleteMessage(m)}>Delete</button><span>{m.read_at ? 'Read' : m.delivered_at ? 'Delivered' : 'Sent'}</span></>}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                  {undoMessage && <div className="flex items-center justify-between rounded-xl border border-[rgb(var(--bn-jade)/0.4)] bg-[rgb(var(--bn-jade)/0.1)] px-3 py-2 text-xs text-[rgb(var(--bn-text))]"><span>Message sent</span><button type="button" onClick={handleUndoMessage} className="font-extrabold text-[rgb(var(--bn-jade))]">Undo</button></div>}
                  <input
                    ref={msgPhotoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;
                      if (file) { clearChatVoiceDraft(); setMsgAttachmentFile(file); }
                      event.currentTarget.value = '';
                      setShowChatPlusMenu(false);
                    }}
                  />
                  <input
                    ref={msgCameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;
                      if (file) { clearChatVoiceDraft(); setMsgAttachmentFile(file); }
                      event.currentTarget.value = '';
                      setShowChatPlusMenu(false);
                    }}
                  />
                  <input
                    ref={msgVideoInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;
                      if (file) { clearChatVoiceDraft(); setMsgAttachmentFile(file); }
                      event.currentTarget.value = '';
                      setShowChatPlusMenu(false);
                    }}
                  />
                  <input
                    ref={msgDocInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.mp3,.m4a,.wav,.ogg,.webm,audio/*"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;
                      if (file) { clearChatVoiceDraft(); setMsgAttachmentFile(file); }
                      event.currentTarget.value = '';
                      setShowChatPlusMenu(false);
                    }}
                  />
                  {showChatPlusMenu && (
                    <div className="shrink-0 rounded-2xl border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-soft))] p-3 shadow-[0_0_24px_rgb(var(--bn-jade)/0.1)]">
                      <div className="mb-2 flex items-center justify-between">
                        <p className="text-xs font-extrabold text-[rgb(var(--bn-text))]">Attachments</p>
                        <button type="button" onClick={() => setShowChatPlusMenu(false)} aria-label="Close attachments" className="rounded-full p-1 text-[rgb(var(--bn-muted))]"><X size={16} /></button>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        <button type="button" onClick={() => msgPhotoInputRef.current?.click()} className="flex flex-col items-center gap-1 rounded-xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3 text-[rgb(var(--bn-jade))]"><ImageIcon size={19} /><span className="text-[10px] text-[rgb(var(--bn-text))]">Photos</span></button>
                        <button type="button" onClick={() => msgVideoInputRef.current?.click()} className="flex flex-col items-center gap-1 rounded-xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3 text-[rgb(var(--bn-jade))]"><Video size={19} /><span className="text-[10px] text-[rgb(var(--bn-text))]">Videos</span></button>
                        <button type="button" onClick={() => msgCameraInputRef.current?.click()} className="flex flex-col items-center gap-1 rounded-xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3 text-[rgb(var(--bn-jade))]"><Camera size={19} /><span className="text-[10px] text-[rgb(var(--bn-text))]">Camera</span></button>
                        <button type="button" onClick={() => msgDocInputRef.current?.click()} className="flex flex-col items-center gap-1 rounded-xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3 text-[rgb(var(--bn-jade))]"><FileText size={19} /><span className="text-[10px] text-[rgb(var(--bn-text))]">Files / Audio</span></button>
                      </div>
                      <p className="mt-2 text-[10px] text-[rgb(var(--bn-muted))]">Choose a file to attach. Maximum size: 30 MB.</p>
                    </div>
                  )}
                  {chatVoiceUrl && !isRecordingChatVoice && (
                    <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-jade)/0.06)] px-3 py-2">
                      <Mic size={15} className="shrink-0 text-[rgb(var(--bn-jade))]" />
                      <audio src={chatVoiceUrl} controls className="h-8 min-w-0 flex-1" />
                      <span className="shrink-0 text-[10px] text-[rgb(var(--bn-muted))]">{chatVoiceSeconds}s</span>
                      <button type="button" onClick={clearChatVoiceDraft} aria-label="Remove voice note" className="shrink-0 text-[rgb(var(--bn-muted))]"><X size={16} /></button>
                    </div>
                  )}
                  {isRecordingChatVoice && (
                    <div className="flex shrink-0 items-center justify-between rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-[rgb(var(--bn-text))]">
                      <span className="flex items-center gap-2"><span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> Recording voice note · {chatVoiceSeconds}s</span>
                      <button type="button" onClick={stopChatVoiceRecording} className="font-bold text-[rgb(var(--bn-jade))]">Stop</button>
                    </div>
                  )}
                  {msgAttachmentFile && (
                    <div className="flex shrink-0 items-center justify-between gap-3 rounded-xl border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-jade)/0.06)] px-3 py-2">
                      <div className="flex min-w-0 items-center gap-2 text-xs text-[rgb(var(--bn-text))]"><FileText size={15} className="shrink-0 text-[rgb(var(--bn-jade))]" /><span className="truncate">{msgAttachmentFile.name}</span><span className="shrink-0 text-[10px] text-[rgb(var(--bn-muted))]">{(msgAttachmentFile.size / (1024 * 1024)).toFixed(1)} MB</span></div>
                      <button type="button" onClick={() => setMsgAttachmentFile(null)} aria-label="Remove attachment" className="shrink-0 text-[rgb(var(--bn-muted))]"><X size={16} /></button>
                    </div>
                  )}
                  {selectedGifUrl && (
                    <div className="flex shrink-0 items-center justify-between gap-3 rounded-xl border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-jade)/0.06)] p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={selectedGifUrl} alt={selectedGifType === 'stickers' ? 'Selected sticker' : 'Selected GIF'} className="h-16 max-w-[120px] rounded-lg object-cover" />
                      <button type="button" onClick={() => { setSelectedGifUrl(null); setSelectedGifType(null); }} className="text-xs font-semibold text-[rgb(var(--bn-jade))]">Remove {selectedGifType === 'stickers' ? 'sticker' : 'GIF'}</button>
                    </div>
                  )}
                  <form onSubmit={(e) => handleSendMessage(e)} className="shrink-0 flex items-center gap-2 rounded-2xl border border-[rgb(var(--bn-jade)/0.35)] bg-[rgb(var(--bn-card))] p-2 pb-[max(env(safe-area-inset-bottom),0.5rem)]">
                    <button type="button" aria-label="Open attachment centre" aria-expanded={showChatPlusMenu} onClick={() => setShowChatPlusMenu((value) => !value)} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${showChatPlusMenu ? 'border-[rgb(var(--bn-jade))] bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]' : 'border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] text-[rgb(var(--bn-jade))]'}`}><Plus size={20} /></button>
                    <button type="button" onClick={() => setShowGifPicker(true)} className="flex h-9 shrink-0 items-center justify-center rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-2.5 text-[10px] font-extrabold text-[rgb(var(--bn-jade))]">GIF</button>
                    <button type="button" aria-label={isRecordingChatVoice ? 'Stop voice recording' : 'Record voice note'} disabled={Boolean(msgAttachmentFile)} onClick={() => isRecordingChatVoice ? stopChatVoiceRecording() : startChatVoiceRecording()} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${isRecordingChatVoice ? 'border-red-500 bg-red-500/15 text-[rgb(var(--bn-danger))]' : 'border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] text-[rgb(var(--bn-jade))]'}`}><Mic size={18} /></button>
                    <input
                      type="text"
                      value={msgBody}
                      onChange={(e) => setMsgBody(e.target.value)}
                      placeholder="Write a message..."
                      className="min-w-0 flex-1 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] px-4 py-2 text-xs text-[rgb(var(--bn-text))]"
                    />
                    <button
                      type="submit"
                      disabled={sendingMsg || (!msgBody.trim() && !msgAttachmentFile && !chatVoiceBlob && !selectedGifUrl)}
                      className="px-4 py-2 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold disabled:opacity-50"
                    >
                      {sendingMsg ? 'Sending…' : 'Send'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
          {screen === 'info' && (
            <section className="rounded-3xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-[rgb(var(--bn-text))]">
                  {({ about: 'ABOUT BLIPNUVIA', features: 'EXPLORE OUR FEATURES', guidelines: 'COMMUNITY GUIDELINES', safety: 'SAFETY CENTRE', support: 'HELP & SUPPORT', privacy: 'PRIVACY POLICY', terms: 'TERMS OF SERVICE', deletion: 'ACCOUNT DELETION POLICY' } as const)[activeInfoView]}
                </h2>
                <button type="button" onClick={() => setScreen('settings')} className="text-xs font-bold text-[rgb(var(--bn-jade))]">Back</button>
              </div>
              {activeInfoView === 'about' && <div className="space-y-2 text-sm text-[rgb(var(--bn-text))]"><p className="font-bold text-[rgb(var(--bn-text))]">Where every scroll sparks something new. Discover. Connect. Explore.</p><p>BlipNuvia is a social, creative and community platform built to help people discover ideas, connect with others, share stories and create.</p><p>Social: Instagram, TikTok, X, YouTube and Facebook — @blipnuvia.</p></div>}
              {activeInfoView === 'features' && <ul className="list-disc pl-5 text-sm text-[rgb(var(--bn-text))] space-y-1"><li>BlipNuvia Feed</li><li>Communities</li><li>Stories</li><li>Studio and Creator Tools</li><li>Direct Messaging</li><li>BlipNuvia AI Assistant</li></ul>}
              {activeInfoView === 'guidelines' && <div className="text-sm text-[rgb(var(--bn-text))] space-y-2"><p>Be respectful. Harassment, threats, hate, impersonation, spam, scams and fraud are prohibited.</p><p>Child sexual abuse material, grooming and exploitation of minors are strictly prohibited and may be reported to relevant authorities.</p><p>Clearly label adult-eligible content. Do not post explicit or 18+ material where minors can access it.</p></div>}
              {activeInfoView === 'safety' && <div className="text-sm text-[rgb(var(--bn-text))] space-y-2"><p>BlipNuvia has a minimum registration age of 13. Teen accounts (13–17) are intended to receive age-appropriate content filtering. Where required, parent or guardian consent notices apply.</p><p>Use privacy settings, block or mute accounts and keywords, report abusive content, use a strong unique password and never share login codes.</p></div>}
              {activeInfoView === 'support' && <div className="text-sm text-[rgb(var(--bn-text))] space-y-2"><p>For sign-in, profile, posting or safety issues, contact support.</p><p>Support: support@blipnuvia.com (fallback: blipnuvia@gmail.com)</p><p>Privacy: privacy@blipnuvia.com · Legal: legal@blipnuvia.com</p></div>}
              {activeInfoView === 'privacy' && <div className="text-sm text-[rgb(var(--bn-text))] space-y-2"><p>BlipNuvia uses Supabase for authentication, database and media storage; Vercel for hosting and deployment; GitHub for source hosting and version control; and StackBlitz as a development environment. Other API providers may process requests made through internal API routes.</p><p>Personal data is used to operate accounts, provide platform features, maintain safety and respond to support requests. Applicable data-protection rights, including GDPR rights where applicable, are respected. Contact privacy@blipnuvia.com.</p><p>Do not treat this in-app summary as a substitute for a jurisdiction-specific legal review or a complete data inventory.</p></div>}
              {activeInfoView === 'terms' && <div className="text-sm text-[rgb(var(--bn-text))] space-y-2"><p>BlipNuvia initially operates under its founder&apos;s personal/legal name in Nigeria. Corporate Affairs Commission registration is planned as a subsequent step; the platform is not represented as an already incorporated company.</p><p>These terms are governed by the laws of the Federal Republic of Nigeria, subject to the jurisdiction of competent Nigerian courts and mandatory international data-protection rights, including GDPR where applicable.</p><p>Contact: legal@blipnuvia.com.</p></div>}
              {activeInfoView === 'deletion' && <div className="text-sm text-[rgb(var(--bn-text))] space-y-2"><p>After user confirmation and successful processing, access is revoked and account/profile content is removed from active systems. Limited encrypted backups or security/legal records may be retained only as required by law or security policy.</p><button type="button" onClick={() => { setActiveSettingsSection('overview'); setScreen('settings'); setDeleteAccountOpen(true); }} className="rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] px-4 py-2 text-xs font-bold text-[rgb(var(--bn-on-jade))]">Go to Account Deletion</button></div>}
            </section>
          )}
          {/* NOTIFICATIONS SCREEN */}
          {screen === 'notifications' && (
            <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-5 space-y-4">
              <h2 className="text-lg font-extrabold text-[rgb(var(--bn-text))]">Notifications</h2>
              {!userId ? (
                <p className="text-xs text-[rgb(var(--bn-muted))]">Sign in to see your activity notifications.</p>
              ) : derivedNotifications.length === 0 ? (
                <p className="text-xs text-[rgb(var(--bn-muted))]">No notifications yet.</p>
              ) : (
                <div className="space-y-2">
                  {derivedNotifications.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <p className="text-[rgb(var(--bn-text))]">{n.text}</p>
                      <span className="text-[10px] text-[rgb(var(--bn-muted))] shrink-0">
                        {formatTimeAgo(n.created_at)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {/* PROFILE & PUBLIC PROFILE SCREENS */}
          {(screen === 'profile' || screen === 'public_profile') && (() => {
            const targetId = screen === 'profile' ? userId : viewingProfileId;
            const targetProfile = targetId ? profileMap[targetId] || null : null;
            const isOwnProfile = Boolean(userId && targetId === userId);
            const userPostsList = visiblePosts
              .filter((p) => (p.author_id || p.user_id) === targetId)
              .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
            const targetFollowers = follows.filter((f) => f.following_id === targetId).length;
            const targetFollowing = follows.filter((f) => f.follower_id === targetId).length;
            const isFollowingTarget = Boolean(targetId && followingIds.has(targetId));
            const savedIds = new Set(savedPosts.filter((item) => item.user_id === userId).map((item) => item.post_id));
            const likedIds = new Set(likes.filter((item) => item.user_id === userId).map((item) => item.post_id));
            let displayList = userPostsList;
            if (profileTab === 'videos') displayList = userPostsList.filter((post) => post.type === 'video');
            else if (profileTab === 'photos') displayList = userPostsList.filter((post) => post.type === 'photo');
            else if (profileTab === 'saved' && isOwnProfile) displayList = visiblePosts.filter((post) => savedIds.has(post.id));
            else if (profileTab === 'liked' && isOwnProfile) displayList = visiblePosts.filter((post) => likedIds.has(post.id));
            else if (profileTab === 'private' && isOwnProfile) displayList = userPostsList.filter((post) => post.visibility === 'private');
            else if (profileTab === 'reposts' && isOwnProfile) displayList = visiblePosts.filter((post) => repostedIds.includes(post.id));
            else if (profileTab === 'communities') displayList = [];
            return (
              <div className="flex min-h-full w-full flex-1 flex-col overflow-y-auto bg-transparent pb-24 text-[rgb(var(--bn-text))]">
                <div className="sticky top-0 z-20 flex shrink-0 items-center justify-between border-b border-[rgb(var(--bn-jade)/0.2)] bg-[rgb(var(--bn-bg)/0.95)] px-4 py-3 pt-[max(env(safe-area-inset-top),0.75rem)] backdrop-blur-xl">
                  <div className="flex items-center gap-2"><span className="text-sm font-black tracking-[0.14em] text-[rgb(var(--bn-text))]">BLIPNUVIA</span><span className="hidden text-[10px] font-semibold text-[rgb(var(--bn-jade))] sm:inline">Connect • Belong</span></div>
                  <div className="flex items-center gap-2">
                    <button type="button" aria-label="Find people" title="Add friends" onClick={() => { setScreen('inbox'); setInboxSection('contacts'); setInboxSearchQuery(''); }} className="rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-card))] p-2.5 text-[rgb(var(--bn-jade))] shadow-[0_0_16px_rgb(var(--bn-jade)/0.08)]"><Contact size={18} /></button>
                    <button type="button" aria-label="Profile QR code" title="Profile QR" onClick={() => setShowQrModal(true)} className="rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-card))] p-2.5 text-[rgb(var(--bn-jade))]"><QrCode size={18} /></button>
                    <button type="button" aria-label="BLIPNUVIA PULSE" title="BLIPNUVIA PULSE" onClick={() => setScreen('notifications')} className="rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-card))] p-2.5 text-[rgb(var(--bn-jade))]"><Bell size={18} /></button>
                    <button type="button" aria-label="Profile quick menu" title="Profile menu" onClick={() => { setActiveSettingsSection('overview'); setScreen('settings'); }} className="rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-card))] p-2.5 text-[rgb(var(--bn-jade))]"><Menu size={18} /></button>
                  </div>
                </div>
                <div className="relative h-52 w-full shrink-0 bg-[rgb(var(--bn-bg))] sm:h-64">
                  <div className="absolute inset-0 overflow-hidden [border-radius:0_0_50%_50%/0_0_22%_22%]">
                    {targetProfile?.banner_type === 'live' && (isOwnProfile && profileBannerVideoPreview ? profileBannerVideoPreview : targetProfile.live_banner_url) ? (
                      <video
                        ref={profileBannerVideoPreviewRef}
                        src={isOwnProfile && profileBannerVideoPreview ? profileBannerVideoPreview : targetProfile.live_banner_url || undefined}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        aria-label="Live profile banner video"
                        className="h-full w-full object-cover"
                        onError={() => setProfileBannerVideoError('The selected banner video could not be played.')}
                      />
                    ) : targetProfile?.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={targetProfile.cover_url} alt="Profile cover photo" className="h-full w-full object-cover" />
                    ) : <div className="h-full w-full bg-[radial-gradient(ellipse_at_18%_20%,rgb(var(--bn-jade)/0.24),transparent_45%),radial-gradient(ellipse_at_85%_80%,rgb(var(--bn-jade)/0.3),transparent_48%),linear-gradient(135deg,rgb(var(--bn-bg)),rgb(var(--bn-card)))]" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--bn-bg)/0.35)] to-transparent" />
                    {targetId && liveHostIds.has(targetId) && (
                      <div className="live-profile-banner absolute left-3 top-14 z-10 rounded-full bg-red-600 px-3 py-1 text-[10px] font-extrabold tracking-wider text-white">LIVE NOW</div>
                    )}
                  </div>
                  {isOwnProfile && <button type="button" onClick={() => { setActiveSettingsSection('overview'); setScreen('settings'); }} aria-label="Change cover photo" className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 py-2 text-[10px] font-bold text-white backdrop-blur"><Camera size={14} /> Cover</button>}
                </div>
                <div className="relative z-10 -mt-14 px-4 sm:-mt-20 sm:px-6">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="relative h-28 w-28 shrink-0 rounded-full bg-gradient-to-br from-[rgb(var(--bn-jade))] via-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] p-[3px] shadow-[0_0_25px_rgb(var(--bn-jade)/0.32)] sm:h-32 sm:w-32">
                      <button type="button" onClick={() => isOwnProfile ? profileAvatarInputRef.current?.click() : targetId && openAvatarQuickActions(targetId)} aria-label={isOwnProfile ? 'Upload your profile photo' : 'Open avatar quick actions'} className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[3px] border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] text-2xl font-black text-[rgb(var(--bn-text))]">
                        {targetProfile?.avatar_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={targetProfile.avatar_url} alt="Profile avatar" className="h-full w-full object-cover" />
                        ) : getInitials(targetProfile?.full_name, targetProfile?.handle)}
                        {isOwnProfile && <span className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] shadow-[0_0_14px_rgb(var(--bn-jade)/0.45)]"><Camera size={15} /></span>}
                      </button>
                      {isOwnProfile && <input ref={profileAvatarInputRef} type="file" accept="image/*" disabled={avatarUploading} className="hidden" onChange={(event) => void handleQuickAvatarUpload(event.target.files?.[0])} />}
                    </div>
                  </div>
                  <div className="mt-4 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2"><h2 className="text-2xl font-black tracking-tight text-[rgb(var(--bn-text))]">{targetProfile?.full_name || 'BlipNuvia Member'}</h2>{targetProfile?.is_verified && <BlipNuviaVerifiedBadge size={18} />}<span className="rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-card))] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[rgb(var(--bn-jade))]">{targetProfile?.profile_type || 'Personal'}</span></div>
                    <p className="text-xs font-semibold text-[rgb(var(--bn-muted))]">@{targetProfile?.handle || 'member'}</p>
                    {targetProfile?.bio && <p className="max-w-2xl whitespace-pre-wrap pt-1 text-sm leading-relaxed text-[rgb(var(--bn-text))]">{targetProfile.bio}</p>}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {[{ value: userPostsList.length, label: 'Posts' }, { value: targetFollowers, label: 'Followers' }, { value: targetFollowing, label: 'Following' }].map((stat) => <div key={stat.label} className="rounded-2xl border border-[rgb(var(--bn-jade)/0.25)] bg-gradient-to-b from-[rgb(var(--bn-card))] to-[rgb(var(--bn-soft))] px-2 py-3 text-center shadow-[0_0_18px_rgb(var(--bn-jade)/0.06)]"><p className="text-lg font-black tabular-nums text-[rgb(var(--bn-text))]">{stat.value}</p><p className="mt-0.5 text-[10px] font-semibold text-[rgb(var(--bn-muted))]">{stat.label}</p></div>)}
                  </div>
                  <div className="mt-3 flex gap-2">
                      {isOwnProfile ? <>
                        <button type="button" onClick={() => { setActiveSettingsSection('overview'); setScreen('settings'); }} className="flex-1 rounded-full border border-[rgb(var(--bn-jade)/0.5)] bg-[rgb(var(--bn-card))] px-4 py-2.5 text-[11px] font-extrabold text-[rgb(var(--bn-text))]">Edit profile</button>
                        <button type="button" onClick={async () => { const link = `${window.location.origin}/?profile=${userId}`; try { if (navigator.share) await navigator.share({ url: link }); else { await navigator.clipboard.writeText(link); showToast('Profile link copied.'); } } catch {} }} className="flex-1 rounded-full border border-[rgb(var(--bn-jade)/0.5)] bg-[rgb(var(--bn-card))] px-4 py-2.5 text-[11px] font-extrabold text-[rgb(var(--bn-text))]">Share</button>
                        <button type="button" onClick={() => setProfileTab('saved')} className="flex-1 rounded-full border border-[rgb(var(--bn-jade)/0.5)] bg-[rgb(var(--bn-card))] px-4 py-2.5 text-[11px] font-extrabold text-[rgb(var(--bn-text))]">Saved</button>
                      </> : targetId && <>
                        <button type="button" onClick={() => handleToggleFollow(targetId)} className={`flex-1 rounded-full px-5 py-2.5 text-[11px] font-extrabold ${isFollowingTarget ? 'border border-[rgb(var(--bn-text)/0.2)] bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))]' : 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'}`}>{isFollowingTarget ? 'Following' : 'Follow'}</button>
                        <button type="button" onClick={() => { if (targetProfile?.handle) { setMsgRecipientHandle(targetProfile.handle); setActiveConversationHandle(targetProfile.handle); setScreen('inbox'); } }} className="flex-1 rounded-full border border-[rgb(var(--bn-jade)/0.4)] bg-[rgb(var(--bn-card))] px-4 py-2.5 text-[11px] font-bold text-[rgb(var(--bn-jade))]">Message</button>
                        <button type="button" aria-pressed={savedProfileIds.includes(targetId)} onClick={() => void toggleSavedProfile(targetId)} className="flex-1 rounded-full border border-[rgb(var(--bn-jade)/0.4)] bg-[rgb(var(--bn-card))] px-4 py-2.5 text-[11px] font-bold text-[rgb(var(--bn-jade))]">{savedProfileIds.includes(targetId) ? 'Saved' : 'Save'}</button>
                      </>}
                    </div>
                  {isOwnProfile && <div className="mt-4 rounded-2xl border border-[rgb(var(--bn-jade)/0.2)] bg-[rgb(var(--bn-card)/0.8)] p-3 shadow-[0_0_20px_rgb(var(--bn-jade)/0.05)]">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[rgb(var(--bn-jade)/0.5)] bg-[rgb(var(--bn-soft))] text-xs font-black text-[rgb(var(--bn-text))]">{currentUserProfile?.avatar_url ? <img src={currentUserProfile.avatar_url} alt="Your avatar" className="h-full w-full object-cover" /> : getInitials(currentUserProfile?.full_name, currentUserProfile?.handle)}</div>
                      <button type="button" onClick={() => { if (!userId) { setShowAuthModal(true); return; } setComposerMode('post'); setShowComposer(true); }} className="min-w-0 flex-1 rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg))] px-4 py-3 text-left text-xs text-[rgb(var(--bn-muted))]">What&apos;s on your mind?</button>
                      <button type="button" onClick={() => setPublishingMenuOpen(true)} aria-label="Attach media" className="rounded-full p-2 text-[rgb(var(--bn-jade))]"><Camera size={19} /></button>
                    </div>
                  </div>}
                  <div className="mt-5 flex touch-pan-x items-center gap-2 overflow-x-auto border-b border-[rgb(var(--bn-line))] pb-2" data-top-tabs="profile">
                    {(['posts', 'videos', 'photos', 'private', 'saved', 'liked', 'reposts', 'communities'] as const).map((tab) => <button key={tab} type="button" onClick={() => setProfileTab(tab)} className={`shrink-0 rounded-full px-3.5 py-2 text-[11px] font-bold capitalize transition ${profileTab === tab ? 'bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] shadow-[0_0_14px_rgb(var(--bn-jade)/0.2)]' : 'text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-text))]'}`}>{tab}</button>)}
                  </div>
                  <div className="pb-5 pt-3">
                    {isOwnProfile && profileTab === 'saved' && savedProfileIds.length > 0 && (
                      <div data-no-main-swipe className="mb-3 flex gap-3 overflow-x-auto">
                        {savedProfileIds.map((id) => (
                          <button key={id} type="button" onClick={() => openUserProfile(id)} className="flex w-16 shrink-0 flex-col items-center gap-1 text-[11px] text-[rgb(var(--bn-text))]">
                            <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[rgb(var(--bn-soft))] font-bold">{profileMap[id]?.avatar_url ? <img src={profileMap[id]!.avatar_url!} alt="" className="h-full w-full object-cover" /> : getInitials(profileMap[id]?.full_name, profileMap[id]?.handle)}</span>
                            <span className="w-full truncate">{profileMap[id]?.full_name || profileMap[id]?.handle || 'Member'}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {profileTab === 'communities' ? <div className="py-10 text-center text-xs text-[rgb(var(--bn-muted))]">{communities.filter((community) => communityMembers.some((member) => member.community_id === community.id && member.user_id === targetId)).length ? <div className="space-y-2">{communities.filter((community) => communityMembers.some((member) => member.community_id === community.id && member.user_id === targetId)).map((community) => <button key={community.id} type="button" onClick={() => { setActiveCommunityDetailId(community.id); setScreen('community_detail'); }} className="block w-full rounded-xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3 text-left text-[rgb(var(--bn-text))]">{community.name}</button>)}</div> : 'No communities to display yet.'}</div> : displayList.length === 0 ? <div className="flex min-h-44 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.6)] px-5 text-center"><Grid3X3 size={25} className="text-[rgb(var(--bn-jade))]" /><p className="text-sm font-bold text-[rgb(var(--bn-text))]">No {profileTab} yet</p><p className="max-w-xs text-[11px] leading-relaxed text-[rgb(var(--bn-muted))]">Content shared to this profile will appear here.</p></div> : <div className="grid grid-cols-3 gap-1.5 sm:gap-2">{displayList.map((post) => <button key={`profile-grid-${post.id}`} type="button" onClick={() => setOpenCommentsPostId(post.id)} className="group relative aspect-square min-w-0 overflow-hidden rounded-lg border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-soft))] text-left">{post.media_url || post.media_urls?.[0] ? (post.type === 'video' ? <video src={post.media_url || post.media_urls?.[0] || undefined} muted playsInline preload="metadata" className="h-full w-full object-cover" /> : <img src={post.media_url || post.media_urls?.[0] || ''} alt={post.title || 'Post'} className="h-full w-full object-cover" />) : <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[rgb(var(--bn-card))] to-[rgb(var(--bn-bg))] p-2 text-center text-[10px] text-[rgb(var(--bn-text))]">{post.title || post.body || post.content || 'Post'}</div>}{post.type === 'video' && <span className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white"><Play size={12} fill="currentColor" /></span>}<span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2 pb-1.5 pt-5 text-[9px] font-semibold text-white">{post.title || post.tag || 'Post'}</span></button>)}</div>}
                  </div>
                </div>
              </div>
            );
          })()}
          {/* BLIPNUVIA TRAILS SCREEN */}
          {screen === 'trails' && (
            <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] text-[10px] font-extrabold uppercase border border-[rgb(var(--bn-jade)/0.3)]">
                    BlipNuvia Trails
                  </span>
                  <h2 className="mt-1 text-lg font-extrabold text-[rgb(var(--bn-text))]">
                    Connected Learning & Exploration Pathways
                  </h2>
                  <p className="text-xs text-[rgb(var(--bn-text))]">
                    Follow structured topic journeys connecting posts, creators, communities, and opportunities.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {[
                  {
                    id: 'trail-tech-ai',
                    title: 'Technology → Programming → Cybersecurity → Artificial Intelligence',
                    tag: 'Technology',
                    steps: ['Explore Technology Posts', 'Join Tech Communities', 'Ask BlipNuvia AI', 'Browse Tech Opportunities'],
                  },
                  {
                    id: 'trail-creator',
                    title: 'Creator Foundations → Original Audio → Video Studio → Audience Growth',
                    tag: 'Creativity',
                    steps: ['Record Original Sound', 'Edit in Video Studio', 'Publish with Captions', 'Track Creator Studio'],
                  },
                  {
                    id: 'trail-business',
                    title: 'Business Identity → Community Building → Verified Trust → Collaborations',
                    tag: 'Business',
                    steps: ['Set Business Profile', 'Start a Community', 'Connect via Inbox', 'Discover Partnerships'],
                  },
                ].map((trail) => (
                  <div
                    key={trail.id}
                    className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] text-[10px] font-bold">
                        #{trail.tag}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery(trail.tag);
                          setScreen('discover');
                        }}
                        className="px-3.5 py-1 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold"
                      >
                        Follow Trail
                      </button>
                    </div>
                    <p className="text-sm font-extrabold text-[rgb(var(--bn-text))]">{trail.title}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {trail.steps.map((st, idx) => (
                        <span
                          key={st}
                          className="px-2.5 py-1 rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-[11px] text-[rgb(var(--bn-text))]"
                        >
                          {idx + 1}. {st}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* BLIPNUVIA LIBRARY SCREEN */}
          {screen === 'library' && (
            <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2.5">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] text-[10px] font-extrabold uppercase border border-[rgb(var(--bn-jade)/0.3)]">
                    BlipNuvia Library
                  </span>
                  <h2 className="mt-1 text-lg font-extrabold text-[rgb(var(--bn-text))]">
                    Your Saved Posts, Videos & Sounds
                  </h2>
                  <p className="text-xs text-[rgb(var(--bn-text))]">
                    Organize everything you save across BlipNuvia in one personal vault.
                  </p>
                </div>
              </div>
              {!userId ? (
                <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-4 text-xs text-[rgb(var(--bn-text))] flex items-center justify-between">
                  <span>Sign in to access your saved BlipNuvia Library.</span>
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] font-extrabold"
                  >
                    Sign In
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3.5">
                      <p className="text-[rgb(var(--bn-text))]">Saved Posts & Videos</p>
                      <p className="text-xl font-extrabold text-[rgb(var(--bn-jade))] mt-1">
                        {savedPosts.filter((s) => s.user_id === userId).length}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3.5">
                      <p className="text-[rgb(var(--bn-text))]">Favorite Sounds</p>
                      <p className="text-xl font-extrabold text-[rgb(var(--bn-jade))] mt-1">
                        {favoriteSoundIds.size}
                      </p>
                    </div>
                  </div>
                  {(() => {
                    const savedIds = new Set(
                      savedPosts.filter((s) => s.user_id === userId).map((s) => s.post_id)
                    );
                    const userSavedList = visiblePosts.filter((p) => savedIds.has(p.id));
                    if (userSavedList.length === 0) {
                      return (
                        <p className="text-xs text-[rgb(var(--bn-text))] py-4 text-center">
                          No saved posts yet. Tap the bookmark icon on any post or video to add it to your Library.
                        </p>
                      );
                    }
                    return (
                      <div className="space-y-4">
                        {userSavedList.map((p) => renderPostCard(p))}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
          {/* BLIPNUVIA OPPORTUNITIES SCREEN */}
          {screen === 'opportunities' && (
            <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-5 space-y-4">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))] text-[10px] font-extrabold uppercase border border-[rgb(var(--bn-jade)/0.3)]">
                  BlipNuvia Opportunities
                </span>
                <h2 className="mt-1 text-lg font-extrabold text-[rgb(var(--bn-text))]">
                  Jobs, Grants, Scholarships & Creator Collaborations
                </h2>
                <p className="text-xs text-[rgb(var(--bn-text))]">
                  Verified community & organization posts tagged with #Opportunities, #Jobs, #Grants, or #Scholarships appear below.
                </p>
              </div>
              {(() => {
                const oppPosts = visiblePosts.filter((p) =>
                  /opportunit|job|grant|scholarship|internship|hiring|freelance/i.test(
                    `${p.tag || ''} ${p.title || ''} ${p.body || ''}`
                  )
                );
                if (oppPosts.length === 0) {
                  return (
                    <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-6 text-center space-y-2">
                      <p className="text-sm font-extrabold text-[rgb(var(--bn-text))]">
                        No verified opportunity listings posted yet.
                      </p>
                      <p className="text-xs text-[rgb(var(--bn-text))]">
                        Organizations and creators can publish genuine opportunities using #Opportunities in the composer.
                      </p>
                    </div>
                  );
                }
                return (
                  <div className="space-y-4">
                    {oppPosts.map((p) => renderPostCard(p))}
                  </div>
                );
              })()}
            </div>
          )}
          {/* COMMUNITY DETAIL SCREEN */}
          {screen === 'community_detail' && activeCommunityDetailId && (() => {
            const comm = communityMap[activeCommunityDetailId];
            if (!comm) return null;
            const isJoined = joinedCommunityIds.has(comm.id);
            const commPosts = visiblePosts.filter((p) => p.community_id === comm.id);
            return (
              <div className="space-y-4">
                <div className="bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] rounded-3xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2.5">
                    <div>
                      <span className="text-[11px] font-bold text-[rgb(var(--bn-jade))]">{comm.category}</span>
                      <h2 className="text-lg font-extrabold text-[rgb(var(--bn-text))]">{comm.name}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleJoinCommunity(comm.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                        isJoined
                          ? 'bg-[rgb(var(--bn-jade)/0.15)] text-[rgb(var(--bn-jade))]'
                          : 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                      }`}
                    >
                      {isJoined ? 'Joined' : 'Join Community'}
                    </button>
                  </div>
                  {comm.description && (
                    <p className="text-xs text-[rgb(var(--bn-text))]">{comm.description}</p>
                  )}
                </div>
                {userId && <CommunityHub communityName={comm.name} key={comm.id} communityId={comm.id} creatorId={comm.creator_id} userId={userId} profiles={profiles} notify={showToast} />}
                <div className="space-y-4">
                  {commPosts.map((p) => renderPostCard(p))}
                </div>
              </div>
            );
          })()}
        </main>
      </div>
      {showChatComposer && (
        <div className="fixed inset-0 z-[95] flex h-[100dvh] flex-col bg-[rgb(var(--bn-bg))] px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1rem)]" role="dialog" aria-modal="true" aria-label="New message">
          <header className="mb-4 flex items-center justify-between">
            <div><h2 className="text-lg font-extrabold text-[rgb(var(--bn-text))]">New Message</h2><p className="text-xs text-[rgb(var(--bn-muted))]">Start a conversation without leaving Chats.</p></div>
            <button type="button" aria-label="Close new message" onClick={() => setShowChatComposer(false)} className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))]"><X size={18}/></button>
          </header>
          <div className="relative mb-3">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[rgb(var(--bn-muted))]"/>
            <input autoFocus value={chatComposerQuery} onChange={(e) => setChatComposerQuery(e.target.value)} placeholder="Search by name or username..." className="w-full rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-card))] py-3 pl-11 pr-11 text-sm text-[rgb(var(--bn-text))] outline-none focus:border-[rgb(var(--bn-jade))]"/>
            {chatComposerQuery && <button type="button" aria-label="Clear search" onClick={() => setChatComposerQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[rgb(var(--bn-jade))]"><X size={15}/></button>}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[rgb(var(--bn-jade))]">People you can message</p>
            {profiles.filter((person) => person.id !== userId && person.handle && `${person.full_name || ''} ${person.handle}`.toLowerCase().includes(chatComposerQuery.trim().replace(/^@/,'').toLowerCase())).map((person) => (
              <button key={person.id} type="button" onClick={() => { if (!person.handle) return; setInboxSection('chats'); setActiveConversationHandle(person.handle); setMsgRecipientHandle(person.handle); setShowChatComposer(false); setScreen('inbox'); }} className="flex w-full items-center gap-3 border-b border-[rgb(var(--bn-card))] py-3 text-left">
                <span onClick={(event) => { event.stopPropagation(); openAvatarQuickActions(person.id); }} className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-soft))] text-[rgb(var(--bn-text))]">{person.avatar_url ? <img src={person.avatar_url} alt="" className="h-full w-full object-cover"/> : getInitials(person.full_name,person.handle)}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-[rgb(var(--bn-text))]">{person.full_name || person.handle}</span><span className="block truncate text-xs text-[rgb(var(--bn-muted))]">@{person.handle}</span></span>
                <MessageCircle size={18} className="text-[rgb(var(--bn-jade))]"/>
              </button>
            ))}
            {profiles.filter((person) => person.id !== userId && person.handle && `${person.full_name || ''} ${person.handle}`.toLowerCase().includes(chatComposerQuery.trim().replace(/^@/,'').toLowerCase())).length === 0 && <p className="py-10 text-center text-sm text-[rgb(var(--bn-muted))]">No matching people found.</p>}
          </div>
        </div>
      )}
      {showChatThreeDotMenu && !activeConversationHandle && (
        <div className="fixed inset-0 z-[94] bg-black/55" onClick={() => setShowChatThreeDotMenu(false)}>
          <div className="absolute bottom-[calc(5.4rem+env(safe-area-inset-bottom))] left-3 right-3 mx-auto max-w-md rounded-3xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3 shadow-2xl md:bottom-auto md:left-auto md:right-6 md:top-20" onClick={(e) => e.stopPropagation()}>
            <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-widest text-[rgb(var(--bn-jade))]">Chat Management</p>
            <button type="button" onClick={async () => { setShowChatThreeDotMenu(false); if (!supabase || !currentUserProfile?.handle) { showToast('Sign in to update message read status.'); return; } const now = new Date().toISOString(); const { error } = await supabase.from('messages').update({ read_at: now }).eq('recipient_handle', currentUserProfile.handle).is('read_at', null); if (error) { showToast(`Could not mark messages as read: ${error.message}`); return; } setMessages((items) => items.map((m) => m.recipient_handle.toLowerCase() === currentUserProfile.handle!.toLowerCase() && !m.read_at ? {...m, read_at: now} : m)); showToast('All messages marked as read.'); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">✓ Mark All as Read</button>
            <button type="button" onClick={() => { setConversationFilter('starred'); setShowChatThreeDotMenu(false); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">★ Starred Messages</button>
            <button type="button" onClick={() => { setConversationFilter('archived'); setShowChatThreeDotMenu(false); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">▣ Archived Chats</button>
            <button type="button" onClick={() => { setShowChatThreeDotMenu(false); setShowCreateMenu(true); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">◎ Manage Group Chats</button>
            <button type="button" onClick={() => { setShowChatThreeDotMenu(false); setScreen('settings'); setActiveSettingsSection('notifications'); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">♧ Notification Settings</button>
            <button type="button" onClick={() => { setShowChatThreeDotMenu(false); setScreen('settings'); setActiveSettingsSection('overview'); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">⚙ Chat Settings</button>
          </div>
        </div>
      )}
      {showBlipSpaceManagementMenu && (
        <div className="fixed inset-0 z-[94] flex h-[100dvh] min-h-[100svh] w-full flex-col overflow-y-auto overscroll-contain bg-[rgb(var(--bn-soft))] px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),1.25rem)]" onClick={() => setShowBlipSpaceManagementMenu(false)}>
          <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center py-6" onClick={(e) => e.stopPropagation()}>
            <header className="mb-5 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[rgb(var(--bn-jade))]">BLIPNUVIA</p><h2 className="mt-1 text-xl font-extrabold text-[rgb(var(--bn-text))]">Blip Space</h2><p className="text-xs text-[rgb(var(--bn-muted))]">Connect • Belong</p></div><button type="button" aria-label="Close Blip Space menu" onClick={() => setShowBlipSpaceManagementMenu(false)} className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))]"><X size={18}/></button></header>
            <div className="rounded-[2rem] border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-3 sm:p-5">
            <button type="button" onClick={() => { setShowBlipSpaceManagementMenu(false); setBlipSpaceSearchQuery(''); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">⌕ Find People</button>
            <button type="button" onClick={() => { setShowBlipSpaceManagementMenu(false); setBlipSpaceFilter('blipnuvia'); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">♙ My Connections</button>
            <button type="button" onClick={() => { setShowBlipSpaceManagementMenu(false); showToast(connectionRequests.length ? `${connectionRequests.length} pending connection request${connectionRequests.length === 1 ? '' : 's'}.` : 'You have no pending connection requests.'); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">↗ Connection Requests{connectionRequests.length > 0 ? ` (${connectionRequests.length})` : ''}</button>
            <button type="button" onClick={() => { setShowBlipSpaceManagementMenu(false); setBlipSpaceFilter('favourites'); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">♥ Favourites</button>
            <button type="button" onClick={() => { setShowBlipSpaceManagementMenu(false); setBlipSpaceFilter('phone'); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">▤ Phone Contacts</button>
            <button type="button" onClick={() => { setShowBlipSpaceManagementMenu(false); setShowCreateMenu(true); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">◎ My Groups</button>
            <button type="button" onClick={() => { setShowBlipSpaceManagementMenu(false); setShowQrModal(true); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">▦ My QR Identity</button>
            <button type="button" onClick={() => { setShowBlipSpaceManagementMenu(false); setShowQrModal(true); setShowQrScanner(true); setQrScanResult(''); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">▣ Scan QR Code</button>
            <button type="button" onClick={() => { setShowBlipSpaceManagementMenu(false); setScreen('settings'); setActiveSettingsSection('overview'); }} className="w-full rounded-xl px-3 py-3 text-left text-sm text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.05)]">⚙ Blip Space Settings</button>
            </div>
          </div>
        </div>
      )}
      {publishingMenuOpen && (
        <div className="fixed inset-0 z-[95] flex min-h-[100dvh] w-full flex-col overflow-y-auto bg-[rgb(var(--bn-bg))] px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),1.25rem)] animate-in fade-in duration-200">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[rgb(var(--bn-card)/0.45)] via-[rgb(var(--bn-soft)/0.2)] to-transparent" />
          <header className="relative mx-auto mb-8 flex w-full max-w-2xl items-center justify-between">
            <div><p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[rgb(var(--bn-jade))]">BLIPNUVIA</p><h2 className="mt-1 text-2xl font-black tracking-tight text-[rgb(var(--bn-text))]">Create something</h2><p className="mt-1 text-xs text-[rgb(var(--bn-muted))]">Your next moment starts here.</p></div>
            <button type="button" aria-label="Close create menu" onClick={() => setPublishingMenuOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-soft))] text-[rgb(var(--bn-text))] transition hover:border-[rgb(var(--bn-jade))]"><X size={20}/></button>
          </header>
          <div className="relative mx-auto grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { id: 'reel', title: 'Reel', desc: 'Record, edit and share a video.', icon: Film, action: () => { setPublishingMenuOpen(false); setEditorStage('create'); setScreen('editor'); } },
              { id: 'post', title: 'Post', desc: 'Share photos, videos and thoughts.', icon: ImageIcon, action: () => { setPublishingMenuOpen(false); if (!userId) { setShowAuthModal(true); return; } setComposerMode('post'); setShowComposer(true); } },
              { id: 'story', title: 'Story', desc: 'Share a moment for 24 hours.', icon: Camera, action: () => { setPublishingMenuOpen(false); if (!userId) { setShowAuthModal(true); return; } setComposerMode('story'); setShowComposer(true); } },
              { id: 'highlight', title: 'Story Highlight', desc: 'Organise stories into profile collections.', icon: Disc, action: () => { setPublishingMenuOpen(false); showToast('Story Highlights are coming soon.'); } },
              { id: 'live', title: 'Live', desc: 'Start a real-time broadcast.', icon: Radio, action: () => { setPublishingMenuOpen(false); if (!userId || !supabase) { setShowAuthModal(true); return; } setGoLiveOpen(true); } },
              { id: 'channel', title: 'Channel', desc: 'Build a space for your audience.', icon: Users, action: () => { setPublishingMenuOpen(false); showToast('Channels are coming soon.'); } },
            ].map((item) => {
              const Icon = item.icon;
              return <button key={item.id} type="button" onClick={item.action} className="group flex min-h-[104px] items-center gap-4 rounded-[1.6rem] border border-[rgb(var(--bn-line))] bg-gradient-to-br from-[rgb(var(--bn-soft))] to-[rgb(var(--bn-bg))] p-4 text-left shadow-[0_12px_36px_rgba(0,0,0,0.22)] transition duration-200 hover:-translate-y-0.5 hover:border-[rgb(var(--bn-jade)/0.7)] hover:shadow-[0_12px_34px_rgb(var(--bn-jade)/0.1)] active:scale-[0.985]">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[rgb(var(--bn-jade)/0.2)] bg-gradient-to-br from-[rgb(var(--bn-jade)/0.15)] to-[rgb(var(--bn-jade)/0.1)] text-[rgb(var(--bn-jade))] transition group-hover:border-[rgb(var(--bn-jade)/0.5)]"><Icon size={25} strokeWidth={1.8}/></span>
                <span className="min-w-0 flex-1"><strong className="block text-[15px] font-extrabold text-[rgb(var(--bn-text))]">{item.title}</strong><span className="mt-1 block text-xs leading-relaxed text-[rgb(var(--bn-muted))]">{item.desc}</span></span>
                <ChevronRight size={18} className="shrink-0 text-[rgb(var(--bn-muted))] group-hover:text-[rgb(var(--bn-jade))]"/>
              </button>;
            })}
          </div>
          <p className="relative mx-auto mt-7 w-full max-w-2xl text-center text-[10px] tracking-wide text-[rgb(var(--bn-muted))]">MAKE IT YOURS · SHARE IT WITH THE WORLD</p>
        </div>
      )}
      {showCreateMenu && <div className="fixed inset-0 z-[70] flex h-[100dvh] w-full flex-col overflow-y-auto bg-[rgb(var(--bn-bg))] px-5 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1.25rem)]">
        <header className="mb-6 flex items-center justify-between"><button type="button" onClick={() => setShowCreateMenu(false)} className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] text-[rgb(var(--bn-text))]"><ArrowLeft size={19}/></button><div className="text-center"><h2 className="text-lg font-extrabold text-[rgb(var(--bn-text))]">Create &amp; Connect</h2><p className="text-[10px] text-[rgb(var(--bn-muted))]">What would you like to do?</p></div><span className="w-10"/></header>
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-3">
          <button type="button" onClick={() => { setShowCreateMenu(false); setShowNewContactForm(true); }} className="flex items-center gap-4 rounded-3xl border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] p-4 text-left transition hover:border-[rgb(var(--bn-jade)/0.4)]"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[rgb(var(--bn-jade)/0.1)] text-[rgb(var(--bn-jade))]"><UserPlus size={25}/></span><span className="min-w-0 flex-1"><strong className="block text-sm text-[rgb(var(--bn-text))]">New Contact</strong><small className="mt-1 block text-xs text-[rgb(var(--bn-muted))]">Add someone using their phone number or BLIPNUVIA username.</small></span><ChevronRight className="text-[rgb(var(--bn-muted))]"/></button>
          <button type="button" onClick={() => { setShowCreateMenu(false); setInboxSection('contacts'); setInboxSearchQuery(''); }} className="flex items-center gap-4 rounded-3xl border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] p-4 text-left transition hover:border-[rgb(var(--bn-jade)/0.4)]"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[rgb(var(--bn-jade)/0.1)] text-[rgb(var(--bn-jade))]"><Users size={25}/></span><span className="min-w-0 flex-1"><strong className="block text-sm text-[rgb(var(--bn-text))]">New Group</strong><small className="mt-1 block text-xs text-[rgb(var(--bn-muted))]">Find people to start a group conversation. Group creation depends on the existing chat backend.</small></span><ChevronRight className="text-[rgb(var(--bn-muted))]"/></button>
          <button type="button" onClick={() => { setShowCreateMenu(false); setShowCommunityModal(true); }} className="flex items-center gap-4 rounded-3xl border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] p-4 text-left transition hover:border-[rgb(var(--bn-jade)/0.4)]"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[rgb(var(--bn-jade)/0.1)] text-[rgb(var(--bn-jade))]"><Users size={25}/></span><span className="min-w-0 flex-1"><strong className="block text-sm text-[rgb(var(--bn-text))]">New Community</strong><small className="mt-1 block text-xs text-[rgb(var(--bn-muted))]">Create a community using the existing community workflow.</small></span><ChevronRight className="text-[rgb(var(--bn-muted))]"/></button>
          <div className="flex items-center gap-4 rounded-3xl border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] p-4 text-left"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[rgb(var(--bn-jade)/0.1)] text-[rgb(var(--bn-jade))]"><Clock size={25}/></span><span className="min-w-0 flex-1"><strong className="block text-sm text-[rgb(var(--bn-text))]">New Event</strong><small className="mt-1 block text-xs text-[rgb(var(--bn-muted))]">Event creation is not available in the current source/backend yet; no event is created by this placeholder.</small></span><ChevronRight className="text-[rgb(var(--bn-muted))]"/></div>
        </div>
      </div>}
      {showNewContactForm && <div className="fixed inset-0 z-[80] flex h-[100dvh] flex-col overflow-y-auto bg-[rgb(var(--bn-bg))] px-5 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1.25rem)]">
        <header className="mb-5 flex items-center gap-3"><button type="button" onClick={() => setShowNewContactForm(false)} className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] text-[rgb(var(--bn-text))]"><ArrowLeft size={19}/></button><h2 className="text-lg font-extrabold text-[rgb(var(--bn-text))]">New Contact</h2></header>
        <form className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4" onSubmit={async (event) => { event.preventDefault(); const firstName = newContactFirstName.trim(); const lastName = newContactLastName.trim(); const phone = `${newContactCountryCode}${newContactPhone.trim().replace(/^0+/, '')}`; const username = newContactUsername.trim().replace(/^@/, '').toLowerCase(); const email = newContactEmail.trim(); if (!firstName || !newContactPhone.trim()) return; if (!supabase || !userId) { setShowAuthModal(true); return; } if (savedLocalContacts.some((contact) => contact.phone === phone || (username && contact.username.toLowerCase() === username))) { showToast('This contact is already saved.'); return; } const contactName = [firstName, lastName].filter(Boolean).join(' ').trim(); const matchedProfile = username ? Object.values(profileMap).find((profile) => profile?.handle?.toLowerCase() === username) : undefined; const { data, error } = await supabase.from('user_contacts').insert({ owner_id: userId, contact_name: contactName, contact_phone: phone || null, contact_email: email || null, matched_user_id: matchedProfile?.id || null }).select('id, contact_name, contact_phone, contact_email, matched_user_id').single(); if (error || !data) { showToast(`Could not save contact: ${error?.message || 'Unknown error'}`); return; } setSavedLocalContacts((current) => [{ id: String(data.id), firstName, lastName, phone: data.contact_phone || '', username: matchedProfile?.handle || '', email: data.contact_email || '' }, ...current]); setNewContactFirstName(''); setNewContactLastName(''); setNewContactPhone(''); setNewContactUsername(''); setNewContactEmail(''); setShowNewContactForm(false); showToast('Contact saved to your BLIPNUVIA account.'); }}>
          <div className="mx-auto mb-2 flex h-28 w-28 items-center justify-center rounded-full border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-soft))] text-[rgb(var(--bn-jade))]"><UserRound size={40}/></div><p className="text-center text-xs font-bold text-[rgb(var(--bn-jade))]">Add profile photo (not connected yet)</p>
          <label className="text-[10px] font-bold text-[rgb(var(--bn-muted))]">FIRST NAME<input required value={newContactFirstName} onChange={(e) => setNewContactFirstName(e.target.value)} placeholder="Enter first name" className="mt-2 w-full rounded-2xl border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] px-4 py-4 text-sm text-[rgb(var(--bn-text))] outline-none focus:border-[rgb(var(--bn-jade))]"/></label>
          <label className="text-[10px] font-bold text-[rgb(var(--bn-muted))]">LAST NAME<input value={newContactLastName} onChange={(e) => setNewContactLastName(e.target.value)} placeholder="Enter last name" className="mt-2 w-full rounded-2xl border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] px-4 py-4 text-sm text-[rgb(var(--bn-text))] outline-none focus:border-[rgb(var(--bn-jade))]"/></label>
          <label className="text-[10px] font-bold text-[rgb(var(--bn-muted))]">PHONE NUMBER<div className="mt-2 flex gap-2"><select value={newContactCountryCode} onChange={(e) => setNewContactCountryCode(e.target.value)} className="rounded-2xl border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] px-3 text-sm text-[rgb(var(--bn-text))]"><option value="+234">+234</option><option value="+1">+1</option><option value="+44">+44</option><option value="+91">+91</option><option value="+27">+27</option></select><input required inputMode="tel" value={newContactPhone} onChange={(e) => setNewContactPhone(e.target.value.replace(/[^0-9]/g, ''))} placeholder="Enter phone number" className="min-w-0 flex-1 rounded-2xl border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] px-4 py-4 text-sm text-[rgb(var(--bn-text))] outline-none focus:border-[rgb(var(--bn-jade))]"/></div></label>
          <label className="text-[10px] font-bold text-[rgb(var(--bn-muted))]">BLIPNUVIA USERNAME (OPTIONAL)<input value={newContactUsername} onChange={(e) => setNewContactUsername(e.target.value)} placeholder="@username" className="mt-2 w-full rounded-2xl border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] px-4 py-4 text-sm text-[rgb(var(--bn-text))] outline-none focus:border-[rgb(var(--bn-jade))]"/></label>
          <label className="text-[10px] font-bold text-[rgb(var(--bn-muted))]">EMAIL ADDRESS (OPTIONAL)<input type="email" value={newContactEmail} onChange={(e) => setNewContactEmail(e.target.value)} placeholder="Enter email address" className="mt-2 w-full rounded-2xl border border-[rgb(var(--bn-card))] bg-[rgb(var(--bn-soft))] px-4 py-4 text-sm text-[rgb(var(--bn-text))] outline-none focus:border-[rgb(var(--bn-jade))]"/></label>
          <button type="submit" className="mt-auto rounded-full bg-[rgb(var(--bn-jade))] px-5 py-4 text-sm font-extrabold text-[rgb(var(--bn-on-jade))]">Save Contact</button>
        </form>
      </div>}
      {/* COMPACT FLOATING BLIPNUVIA NAVIGATION */}
      {!showComposer && screen !== 'ai' && !activeStory && !goLiveOpen && !activeLiveSession && <nav aria-label="Main navigation" className="md:hidden blip-main-floating-nav fixed bottom-[calc(env(safe-area-inset-bottom)+0.65rem)] left-1/2 z-[60] flex h-[66px] w-[min(74vw,420px)] -translate-x-1/2 items-center justify-between gap-0.5 rounded-full border border-[rgb(var(--bn-jade)/0.4)] px-2 py-2 transition-all">
        {([
          { id: 'home', label: 'Home', Icon: Home, active: screen === 'home' },
          { id: 'discover', label: 'Explore', Icon: Compass, active: screen === 'discover' },
          { id: 'search', label: 'Search', Icon: Search, active: screen === 'search' },
          { id: 'inbox', label: 'Inbox', Icon: MessageCircle, active: screen === 'inbox' },
          { id: 'profile', label: 'Profile', Icon: UserRound, active: screen === 'profile' },
        ] as const).map(({ id, label, Icon, active }) => (
          <button
            key={id}
            type="button"
            aria-label={label}
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              if (id === 'profile' && !userId) { setShowAuthModal(true); return; }
              if (id === 'search') {
                setSearchQuery('');
                setSearchCategory('Top');
                setFocusDiscoverSearch(true);
                setScreen('search');
              } else {
                setFocusDiscoverSearch(false);
                setScreen(id);
              }
            }}
            className={`relative flex h-10 min-w-0 items-center justify-center rounded-full transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--bn-jade))] ${
              active
                ? 'gap-1.5 bg-[rgb(var(--bn-jade)/0.15)] px-2 text-[rgb(var(--bn-jade))] shadow-[inset_0_0_0_1px_rgb(var(--bn-jade)/0.28),0_0_14px_rgb(var(--bn-jade)/0.12)]'
                : 'w-9 px-0 text-[rgb(var(--bn-text))] hover:bg-[rgb(var(--bn-text)/0.06)] hover:text-[rgb(var(--bn-text))]'
            }`}
          >
            <Icon size={19} strokeWidth={active ? 2.3 : 1.9} />
            {active && <span className="whitespace-nowrap text-[10px] font-bold">{label}</span>}
            {id === 'inbox' && unreadInboxCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-[rgb(var(--bn-soft))] bg-[rgb(var(--bn-jade))] px-1 text-[9px] font-black leading-none text-[rgb(var(--bn-on-jade))]">
                {unreadInboxCount > 99 ? '99+' : unreadInboxCount}
              </span>
            )}
          </button>
        ))}
      </nav>}
      {/* MODAL 1: SOUND DETAIL & ATTRIBUTION MODAL */}
      {activeSoundDetail && (() => {
        const creator = profileMap[activeSoundDetail.creator_id];
        const usageCount = soundUsageCounts[activeSoundDetail.id] || 0;
        const perm = canUseSoundInCreation(activeSoundDetail);
        const videosUsingSound = visiblePosts.filter(
          (p) => p.sound_id === activeSoundDetail.id
        );
        return (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-5 space-y-4 max-h-[88dvh] overflow-y-auto">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] flex items-center justify-center shrink-0">
                    <Music size={24} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-[rgb(var(--bn-text))] truncate">
                      {activeSoundDetail.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        const cid = activeSoundDetail.creator_id;
                        setActiveSoundDetail(null);
                        openUserProfile(cid);
                      }}
                      className="text-xs text-[rgb(var(--bn-jade))] font-bold hover:underline"
                    >
                      {activeSoundDetail.artist_name ||
                        creator?.full_name ||
                        creator?.handle ||
                        'BlipNuvia Creator'}
                    </button>
                    <p className="text-[11px] text-[rgb(var(--bn-muted))]">
                      {activeSoundDetail.category || 'Original Audio'} ·{' '}
                      {formatDurationSeconds(activeSoundDetail.duration_seconds)} · {usageCount}{' '}
                      {usageCount === 1 ? 'video' : 'videos'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSoundDetail(null)}
                  className="h-8 w-8 rounded-full bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))] flex items-center justify-center"
                >
                  <X size={16} />
                </button>
              </div>
              {!perm.allowed && (
                <div className="rounded-2xl bg-[rgb(var(--bn-jade)/0.15)] border border-[rgb(var(--bn-jade)/0.4)] p-3 text-xs text-[rgb(var(--bn-jade))] font-semibold">
                  {perm.reason}
                </div>
              )}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleTogglePlaySound(activeSoundDetail)}
                  className="px-4 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))] inline-flex items-center gap-1.5"
                >
                  {playingSoundId === activeSoundDetail.id ? (
                    <>
                      <Pause size={14} /> Pause Preview
                    </>
                  ) : (
                    <>
                      <Play size={14} /> Preview Sound
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleFavoriteSound(activeSoundDetail.id)}
                  className="px-4 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))] inline-flex items-center gap-1.5"
                >
                  <Bookmark
                    size={14}
                    className={
                      favoriteSoundIds.has(activeSoundDetail.id)
                        ? 'fill-[rgb(var(--bn-jade))] text-[rgb(var(--bn-jade))]'
                        : ''
                    }
                  />
                  <span>
                    {favoriteSoundIds.has(activeSoundDetail.id) ? 'Saved' : 'Save Sound'}
                  </span>
                </button>
                {perm.allowed && (
                  <button
                    type="button"
                    onClick={() => {
                      const snd = activeSoundDetail;
                      setActiveSoundDetail(null);
                      handleSelectSoundForVideo(snd);
                    }}
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold"
                  >
                    Use This Sound
                  </button>
                )}
                {userId && activeSoundDetail.creator_id !== userId && (
                  <button
                    type="button"
                    onClick={() => {
                      setReportingSound(activeSoundDetail);
                      setActiveSoundDetail(null);
                    }}
                    className="px-3 py-2 rounded-full bg-[rgb(var(--bn-text)/0.05)] text-[11px] font-bold text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-jade))]"
                  >
                    Report
                  </button>
                )}
              </div>
              {videosUsingSound.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[rgb(var(--bn-line))]">
                  <p className="text-xs font-extrabold text-[rgb(var(--bn-text))]">
                    Videos Using This Sound ({videosUsingSound.length})
                  </p>
                  <div className="space-y-3">
                    {videosUsingSound.slice(0, 4).map((vp) => renderPostCard(vp))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}
      {/* MODAL 2: UPLOAD ORIGINAL SOUND MODAL */}
      {showSoundUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleUploadOriginalSound}
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-5 space-y-3.5 max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[rgb(var(--bn-text))]">Upload Original Sound</h3>
              <button
                type="button"
                onClick={() => setShowSoundUploadModal(false)}
                className="h-8 w-8 rounded-full bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
            {soundUploadError && (
              <div className="rounded-2xl bg-[rgb(var(--bn-jade)/0.15)] border border-[rgb(var(--bn-jade)/0.4)] p-3 text-xs text-[rgb(var(--bn-jade))] font-semibold">
                {soundUploadError}
              </div>
            )}
            <input
              ref={soundFileInputRef}
              type="file"
              accept="audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/ogg,audio/webm,audio/mp4,audio/aac,audio/m4a,audio/x-m4a"
              className="hidden"
              onChange={(e) => handleSelectSoundUploadFile(e.target.files?.[0] || null)}
            />
            <button
              type="button"
              onClick={() => soundFileInputRef.current?.click()}
              className="w-full rounded-2xl border border-dashed border-[rgb(var(--bn-jade)/0.6)] bg-[rgb(var(--bn-bg)/0.8)] p-4 text-center space-y-1 hover:border-[rgb(var(--bn-jade))]"
            >
              <Upload size={20} className="mx-auto text-[rgb(var(--bn-jade))]" />
              <p className="text-xs font-bold text-[rgb(var(--bn-text))]">
                {soundUploadFile ? soundUploadFile.name : 'Choose Approved Audio File'}
              </p>
              <p className="text-[10px] text-[rgb(var(--bn-muted))]">
                MP3, WAV, M4A, AAC, OGG or WebM · Max 25 MB (No video files)
              </p>
            </button>
            {soundUploadPreviewUrl && (
              <div className="rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3 space-y-1">
                <p className="text-[11px] font-bold text-[rgb(var(--bn-text))]">
                  Audio Preview ({formatDurationSeconds(soundUploadDuration)})
                </p>
                <audio src={soundUploadPreviewUrl} controls className="w-full h-8" />
              </div>
            )}
            <input
              type="text"
              value={soundUploadTitle}
              onChange={(e) => setSoundUploadTitle(e.target.value)}
              placeholder="Sound Title (required)"
              className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
            />
            <input
              type="text"
              value={soundUploadArtist}
              onChange={(e) => setSoundUploadArtist(e.target.value)}
              placeholder="Creator / Artist Attribution Name"
              className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
            />
            <select
              value={soundUploadCategory}
              onChange={(e) => setSoundUploadCategory(e.target.value)}
              className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
            >
              {SOUND_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <div className="space-y-2 text-xs">
              <label className="flex items-center justify-between rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3">
                <span className="font-bold text-[rgb(var(--bn-text))]">Allow other creators to reuse</span>
                <input
                  type="checkbox"
                  checked={soundAllowReuse}
                  onChange={(e) => setSoundAllowReuse(e.target.checked)}
                  className="accent-[rgb(var(--bn-jade))]"
                />
              </label>
              <label className="flex items-center justify-between rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3">
                <span className="font-bold text-[rgb(var(--bn-text))]">Publicly discoverable</span>
                <input
                  type="checkbox"
                  checked={soundIsPublic}
                  onChange={(e) => setSoundIsPublic(e.target.checked)}
                  className="accent-[rgb(var(--bn-jade))]"
                />
              </label>
              <label className="flex items-start gap-2 rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3 text-[11px] text-[rgb(var(--bn-text))]">
                <input
                  type="checkbox"
                  checked={soundRightsConfirmed}
                  onChange={(e) => setSoundRightsConfirmed(e.target.checked)}
                  className="accent-[rgb(var(--bn-jade))] mt-0.5"
                />
                <span>
                  I confirm this is my original audio or I hold full rights to distribute it on BlipNuvia without infringing third-party copyrights.
                </span>
              </label>
            </div>
            <button
              type="submit"
              disabled={uploadingSound}
              className="w-full py-2.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold disabled:opacity-50"
            >
              {uploadingSound ? 'Uploading to BlipNuvia Sounds...' : 'Upload Original Sound'}
            </button>
          </form>
        </div>
      )}
      {/* MODAL 3: RECORD VOICE CLIP AS ORIGINAL SOUND */}
      {showVoiceSoundModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSaveVoiceClipToSounds}
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[rgb(var(--bn-text))]">Record Voice Clip</h3>
              <button
                type="button"
                onClick={() => {
                  handleResetVoiceClipRecorder();
                  setShowVoiceSoundModal(false);
                }}
                className="h-8 w-8 rounded-full bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
            {voiceClipError && (
              <div className="rounded-2xl bg-[rgb(var(--bn-jade)/0.15)] border border-[rgb(var(--bn-jade)/0.4)] p-3 text-xs text-[rgb(var(--bn-jade))] font-semibold">
                {voiceClipError}
              </div>
            )}
            <div className="rounded-3xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-5 text-center space-y-3">
              <p className="text-2xl font-extrabold text-[rgb(var(--bn-jade))]">
                {formatDurationSeconds(voiceClipSeconds)}
              </p>
              <p className="text-[11px] text-[rgb(var(--bn-muted))]">
                {voiceClipState === 'idle'
                  ? 'Tap Record to capture your voice as an original BlipNuvia Sound.'
                  : voiceClipState === 'recording'
                  ? 'Recording in progress...'
                  : voiceClipState === 'paused'
                  ? 'Recording paused'
                  : 'Recording ready — preview or save to Your Audio'}
              </p>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {voiceClipState === 'idle' && (
                  <button
                    type="button"
                    onClick={handleStartVoiceClipRecording}
                    className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold inline-flex items-center gap-1.5"
                  >
                    <Mic size={14} />
                    <span>Start Recording</span>
                  </button>
                )}
                {(voiceClipState === 'recording' || voiceClipState === 'paused') && (
                  <>
                    <button
                      type="button"
                      onClick={handlePauseResumeVoiceClip}
                      className="px-4 py-2 rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))]"
                    >
                      {voiceClipState === 'recording' ? 'Pause' : 'Resume'}
                    </button>
                    <button
                      type="button"
                      onClick={handleStopVoiceClipRecording}
                      className="px-4 py-2 rounded-full bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Square size={12} />
                      <span>Stop</span>
                    </button>
                  </>
                )}
                {voiceClipState === 'recorded' && (
                  <button
                    type="button"
                    onClick={handleResetVoiceClipRecorder}
                    className="px-4 py-2 rounded-full bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))]"
                  >
                    Record Again
                  </button>
                )}
              </div>
              {voiceClipUrl && (
                <audio src={voiceClipUrl} controls className="w-full h-8 pt-1" />
              )}
            </div>
            {voiceClipState === 'recorded' && (
              <>
                <input
                  type="text"
                  value={voiceClipTitle}
                  onChange={(e) => setVoiceClipTitle(e.target.value)}
                  placeholder="Name your voice clip..."
                  className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                />
                <label className="flex items-center justify-between rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3 text-xs">
                  <span className="font-bold text-[rgb(var(--bn-text))]">Allow other creators to use</span>
                  <input
                    type="checkbox"
                    checked={voiceClipAllowReuse}
                    onChange={(e) => setVoiceClipAllowReuse(e.target.checked)}
                    className="accent-[rgb(var(--bn-jade))]"
                  />
                </label>
                <label className="flex items-center gap-2 text-[11px] text-[rgb(var(--bn-text))]">
                  <input
                    type="checkbox"
                    checked={voiceClipRightsConfirmed}
                    onChange={(e) => setVoiceClipRightsConfirmed(e.target.checked)}
                    className="accent-[rgb(var(--bn-jade))]"
                  />
                  <span>I confirm this is my own voice recording.</span>
                </label>
                <button
                  type="submit"
                  disabled={savingVoiceClip}
                  className="w-full py-2.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold disabled:opacity-50"
                >
                  {savingVoiceClip ? 'Saving to Your Audio...' : 'Save to Your Audio'}
                </button>
              </>
            )}
          </form>
        </div>
      )}
      {/* MODAL 4: IN-EDITOR ADD SOUND DRAWER */}
      {showEditorSoundSheet && (
        <div className="fixed inset-0 z-[90] h-[100dvh] w-full overflow-hidden bg-[rgb(var(--bn-bg))] flex items-stretch justify-stretch" role="dialog" aria-modal="true" aria-label="Add sound to video">
          <div className="flex h-full min-h-0 w-full flex-col bg-[radial-gradient(circle_at_top_right,rgb(var(--bn-jade)/0.1),transparent_42%),rgb(var(--bn-bg))] px-4 pb-[max(env(safe-area-inset-bottom),1rem)] pt-[max(env(safe-area-inset-top),1rem)] sm:px-8">
            <div className="mx-auto flex h-full min-h-0 w-full max-w-4xl flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[rgb(var(--bn-text))]">Add Sound to Video</h3>
                <p className="text-[11px] text-[rgb(var(--bn-text))]">
                  Preview and select an original sound or voice clip without losing your edits.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditorSoundSheet(false)}
                className="h-8 w-8 rounded-full bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                value={editorSoundSearch}
                onChange={(e) => setEditorSoundSearch(e.target.value)}
                placeholder="Search sounds..."
                className="w-full rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] pl-9 pr-4 py-2 text-xs text-[rgb(var(--bn-text))]"
              />
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[rgb(var(--bn-muted))]"
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide shrink-0">
              {(
                [
                  'Recommended',
                  'Trending',
                  'Original',
                  'Voice Clips',
                  'Your Audio',
                  'Favorites',
                  'Recently Used',
                ] as SoundTab[]
              ).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setEditorSoundTab(t)}
                  className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-bold ${
                    editorSoundTab === t
                      ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                      : 'bg-[rgb(var(--bn-bg)/0.8)] text-[rgb(var(--bn-text))] border border-[rgb(var(--bn-line))]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
              {filteredEditorSoundsList.length === 0 ? (
                <p className="text-xs text-[rgb(var(--bn-muted))] text-center py-8">
                  No sounds found in {editorSoundTab}.
                </p>
              ) : (
                filteredEditorSoundsList.map((s) => renderSoundRow(s, 'editor'))
              )}
            </div>
            </div>
          </div>
        </div>
      )}
      {/* MODAL 5: SOUND REPORT MODAL */}
      {reportingSound && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitSoundReport}
            className="w-full max-w-sm rounded-3xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">Report Sound</h3>
              <button
                type="button"
                onClick={() => setReportingSound(null)}
                className="text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-text))]"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-[rgb(var(--bn-text))]">
              Reporting: <strong>{reportingSound.title}</strong>
            </p>
            <textarea
              rows={3}
              value={soundReportReason}
              onChange={(e) => setSoundReportReason(e.target.value)}
              placeholder="Explain the copyright, moderation, or safety issue..."
              className="w-full rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3 text-xs text-[rgb(var(--bn-text))]"
            />
            <button
              type="submit"
              disabled={submittingSoundReport}
              className="w-full py-2 rounded-full bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-bold disabled:opacity-50"
            >
              {submittingSoundReport ? 'Submitting...' : 'Submit Report'}
            </button>
          </form>
        </div>
      )}
      {/* MODAL 6: UNIFIED COMPOSER (POSTS, STORIES & DIRECT LINK TO VIDEO STUDIO) */}
      {showComposer && (
        <div className="fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-[rgb(var(--bn-bg))] flex items-stretch justify-stretch">
          <div className="w-full h-full min-h-0 max-w-none rounded-none border-0 bg-[rgb(var(--bn-card))] px-4 sm:px-7 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1rem)] space-y-4 overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setComposerMode('post')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                    composerMode === 'post'
                      ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                      : 'bg-[rgb(var(--bn-bg))] text-[rgb(var(--bn-text))]'
                  }`}
                >
                  Post
                </button>
                <button
                  type="button"
                  onClick={() => setComposerMode('story')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                    composerMode === 'story'
                      ? 'bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]'
                      : 'bg-[rgb(var(--bn-bg))] text-[rgb(var(--bn-text))]'
                  }`}
                >
                  Story
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowComposer(false);
                    setEditorStage('create');
                    setScreen('editor');
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-jade)/0.5)] text-[rgb(var(--bn-jade))] text-xs font-bold"
                >
                  🎬 Video Studio
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="h-8 w-8 rounded-full bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateContent} className="w-full max-w-4xl mx-auto space-y-4">
              {composerMode === 'post' && (
                <input
                  type="text"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Optional title..."
                  className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                />
              )}
              <textarea
                rows={6}
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                placeholder={
                  composerMode === 'story'
                    ? 'Add a caption for your 24h story...'
                    : 'Share something with BlipNuvia... (#hashtags, @mentions)'
                }
                className="w-full min-h-36 sm:min-h-48 rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-4 py-4 text-base text-[rgb(var(--bn-text))] resize-y"
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={(e) => handleSelectComposerFiles(e.target.files)}
              />
              <input
                ref={cameraPhotoInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleSelectComposerFiles(e.target.files)}
              />
              <input
                ref={cameraVideoInputRef}
                type="file"
                accept="video/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleSelectComposerFiles(e.target.files)}
              />
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="px-3.5 py-1.5 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))] inline-flex items-center gap-1.5"
                >
                  <ImageIcon size={14} className="text-[rgb(var(--bn-jade))]" />
                  <span>Photo / Media</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowGifPicker(true)}
                  className="px-3.5 py-1.5 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-jade)/0.5)] text-xs font-bold text-[rgb(var(--bn-jade))]"
                >
                  GIF
                </button>
                <button
                  type="button"
                  onClick={() => cameraPhotoInputRef.current?.click()}
                  className="px-3.5 py-1.5 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))] inline-flex items-center gap-1.5"
                >
                  <Camera size={14} className="text-[rgb(var(--bn-jade))]" />
                  <span>Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowComposer(false);
                    setEditorStage('create');
                    setScreen('editor');
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-jade)/0.4)] text-xs font-bold text-[rgb(var(--bn-jade))] inline-flex items-center gap-1.5"
                >
                  <Video size={14} />
                  <span>Create & Edit Video</span>
                </button>
              </div>
              <div className="relative">
                {selectedGifUrl && (
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-[rgb(var(--bn-jade)/0.25)] bg-[rgb(var(--bn-jade)/0.06)] p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={selectedGifUrl} alt={selectedGifType === 'stickers' ? 'Selected sticker' : 'Selected GIF'} className="h-24 max-w-[160px] rounded-xl object-cover" />
                    <button type="button" onClick={() => { setSelectedGifUrl(null); setSelectedGifType(null); }} className="text-xs font-semibold text-[rgb(var(--bn-jade))]">Remove {selectedGifType === 'stickers' ? 'sticker' : 'GIF'}</button>
                  </div>
                )}
                {previewUrls.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {previewUrls.map((u, idx) => (
                      <div key={u} className="relative rounded-2xl overflow-hidden bg-black">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={u} alt="Preview" className="h-28 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveComposerFile(idx)}
                          className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/80 text-white flex items-center justify-center text-xs"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <StickerOverlay stickers={placedStickers} onChange={setPlacedStickers} />
              </div>
              {composerMode === 'post' && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <select
                    value={postVisibility}
                    onChange={(e) =>
                      setPostVisibility(e.target.value as 'public' | 'followers' | 'private')
                    }
                    className="rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3 py-2 text-[rgb(var(--bn-text))]"
                  >
                    <option value="public">Everyone</option>
                    <option value="followers">Followers</option>
                    <option value="private">Only Me</option>
                  </select>
                  <select
                    value={postCommunityId}
                    onChange={(e) => setPostCommunityId(e.target.value)}
                    className="rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3 py-2 text-[rgb(var(--bn-text))]"
                  >
                    <option value="">Main Feed</option>
                    {visibleCommunities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {uploadStatus && (
                <p className="text-xs font-bold text-[rgb(var(--bn-jade))]">{uploadStatus}</p>
              )}
              <div className="flex items-center justify-between gap-2 pt-2">
                {composerMode === 'post' ? (
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="px-4 py-2 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-xs font-bold text-[rgb(var(--bn-text))]"
                  >
                    Save Draft
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  disabled={submittingPost}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold disabled:opacity-50"
                >
                  {submittingPost
                    ? 'Publishing...'
                    : composerMode === 'story'
                    ? 'Publish Story'
                    : 'Publish Post'}
                </button>
              </div>
              {drafts.length > 0 && composerMode === 'post' && (
                <div className="pt-2 border-t border-[rgb(var(--bn-line))] space-y-1.5">
                  <p className="text-[11px] font-bold text-[rgb(var(--bn-muted))]">Saved Drafts ({drafts.length})</p>
                  <div className="flex gap-2 overflow-x-auto">
                    {drafts.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => handleLoadDraft(d)}
                        className="shrink-0 px-3 py-1 rounded-full bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] text-[11px] text-[rgb(var(--bn-text))]"
                      >
                        {d.title || d.body.slice(0, 20) || 'Draft'}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
      {/* MODAL 7: STORY VIEWER */}
      {activeStory && (
        <div className="fixed inset-0 z-[90] h-[100dvh] w-full bg-black flex items-stretch justify-stretch">
          <div className="relative flex h-full w-full flex-col overflow-hidden bg-black px-3 pt-[max(env(safe-area-inset-top),0.75rem)] pb-[max(env(safe-area-inset-bottom),0.75rem)]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span onClick={() => openAvatarQuickActions(activeStory.author_id)} className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[rgb(var(--bn-jade)/0.7)] bg-[rgb(var(--bn-card))] text-[10px] font-bold text-[rgb(var(--bn-text))]">
                  {profileMap[activeStory.author_id]?.avatar_url ? <img src={profileMap[activeStory.author_id]!.avatar_url!} alt="" className="h-full w-full object-cover" /> : getInitials(profileMap[activeStory.author_id]?.full_name, profileMap[activeStory.author_id]?.handle)}
                </span>
                <span className="min-w-0 text-xs font-extrabold text-[rgb(var(--bn-text))]">
                  <span className="block truncate">{profileMap[activeStory.author_id]?.full_name || 'Member Story'}</span>
                  <span className="block text-[10px] font-medium text-[rgb(var(--bn-text))]">{formatTimeAgo(activeStory.created_at)}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="h-8 w-8 rounded-full bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
            {activeStory.media_url && (
              <div className="my-3 min-h-0 flex-1 overflow-hidden bg-black flex items-center justify-center">
                {activeStory.media_type === 'video' ? (
                  <video
                    src={activeStory.media_url}
                    controls
                    autoPlay
                    playsInline
                    className="h-full max-h-full w-full object-contain"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeStory.media_url}
                    alt={activeStory.caption}
                    className="h-full max-h-full w-full object-contain"
                  />
                )}
              </div>
            )}
            <p className="text-sm text-[rgb(var(--bn-text))]">{activeStory.caption}</p>
          </div>
        </div>
      )}
      {/* MODAL 8: CREATE COMMUNITY MODAL */}
      {showCommunityModal && (
        <div className="fixed inset-0 z-[96] flex h-[100dvh] min-h-[100svh] w-full overflow-y-auto overscroll-contain bg-[rgb(var(--bn-card))] px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),1.25rem)]">
          <form
            onSubmit={handleCreateCommunity}
            className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center gap-4 py-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[rgb(var(--bn-text))]">Create Community</h3>
              <button
                type="button"
                onClick={() => setShowCommunityModal(false)}
                className="text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-text))]"
              >
                <X size={16} />
              </button>
            </div>
            <input
              type="text"
              value={commName}
              onChange={(e) => setCommName(e.target.value)}
              placeholder="Community Name"
              className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
            />
            <input
              type="text"
              value={commCategory}
              onChange={(e) => setCommCategory(e.target.value)}
              placeholder="Category"
              className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
            />
            <textarea
              rows={2}
              value={commDesc}
              onChange={(e) => setCommDesc(e.target.value)}
              placeholder="Description"
              className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold"
            >
              Create Community
            </button>
          </form>
        </div>
      )}
      {/* MODAL 9: AUTHENTICATION MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[rgb(var(--bn-text))]">
                {authMode === 'signin'
                  ? 'Sign In to BlipNuvia'
                  : authMode === 'signup'
                  ? 'Create BlipNuvia Account'
                  : 'Reset Password'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-text))]"
              >
                <X size={16} />
              </button>
            </div>
            {authError && <p className="text-xs text-[rgb(var(--bn-jade))] font-semibold">{authError}</p>}
            {authNotice && <p className="text-xs text-[rgb(var(--bn-jade))] font-semibold">{authNotice}</p>}
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'signup' && (
                <>
                  <input
                    type="text"
                    required
                    value={authFullName}
                    onChange={(e) => setAuthFullName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                  />
                  <label className="block text-[11px] font-semibold text-[rgb(var(--bn-text))]">
                    Date of birth (required)
                    <input
                      type="date"
                      required
                      max={new Date().toISOString().slice(0, 10)}
                      value={authBirthDate}
                      onChange={(e) => setAuthBirthDate(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                    />
                  </label>
                  <input
                    type="text"
                    required
                    value={authHandle}
                    onChange={(e) => setAuthHandle(e.target.value)}
                    placeholder="Handle (e.g. creator_one)"
                    className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                  />
                </>
              )}
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email address"
                className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
              />
              {authMode !== 'forgot' && (
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-2xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg)/0.8)] px-3.5 py-2 text-xs text-[rgb(var(--bn-text))]"
                />
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] text-xs font-extrabold disabled:opacity-50"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'signin'
                  ? 'Sign In'
                  : authMode === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Link'}
              </button>
            </form>
            <div className="flex items-center justify-between text-[11px] text-[rgb(var(--bn-text))]">
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                className="text-[rgb(var(--bn-jade))] font-bold"
              >
                {authMode === 'signin' ? 'Create an account' : 'Already have an account? Sign in'}
              </button>
              {authMode === 'signin' && (
                <button
                  type="button"
                  onClick={() => setAuthMode('forgot')}
                  className="text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-text))]"
                >
                  Forgot password?
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {/* RESTORED MODALS: IMMERSIVE VIDEO, CONTENT SHARE, BLIPNUVIA QR AND CONTENT REPORT */}
      {/* MODAL: FULL-SCREEN IMMERSIVE VIDEO VIEWER */}
      {fullScreenVideoPostId !== null && (() => {
        const allVideos = visiblePosts.filter((p) => p.type === 'video' && p.media_url);
        const followedVideos = allVideos.filter((p) => followingIds.has(p.author_id || p.user_id || ''));
        const videoPosts = fullScreenTab === 'Following' ? followedVideos : allVideos;
        const currentIndex = videoPosts.findIndex((p) => p.id === fullScreenVideoPostId);
        const activeVideo =
          currentIndex >= 0
            ? videoPosts[currentIndex]
            : visiblePosts.find((p) => p.id === fullScreenVideoPostId) || null;
        if (!activeVideo || !activeVideo.media_url) return null;
        const vAuthor = profileMap[activeVideo.author_id || activeVideo.user_id || ''];
        const vLiked = Boolean(
          userId && likes.some((l) => l.post_id === activeVideo.id && l.user_id === userId)
        );
        const vSaved = Boolean(
          userId && savedPosts.some((s) => s.post_id === activeVideo.id && s.user_id === userId)
        );
        const vUid = activeVideo.author_id || activeVideo.user_id || '';
        const vCaption = activeVideo.body || activeVideo.title || '';
        const vTags = Array.from(new Set([activeVideo.tag, ...(vCaption.match(/#[\p{L}\p{N}_]+/gu) || [])].filter((t): t is string => Boolean(t)).map((t) => t.replace(/^#/, '')))).slice(0, 4);
        return (
          <div className="fixed inset-0 z-50 overflow-hidden bg-black text-white">
            <div onClick={() => handleVideoDoubleTap(activeVideo.id)} className="absolute inset-0">
              <video id="discovery-fullscreen-video" key={activeVideo.id} src={activeVideo.media_url} controls autoPlay playsInline onLoadedMetadata={(e) => { e.currentTarget.playbackRate = videoPlaybackSpeed; }} className="h-full w-full object-contain" />
            </div>
            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-[calc(env(safe-area-inset-top)+12px)]">
              <button type="button" aria-label="Back to feed" onClick={() => setFullScreenVideoPostId(null)} className="rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xl"><ArrowLeft size={18} /></button>
              <div className="flex items-center gap-3 text-sm drop-shadow">
                {(['Following', 'For You'] as const).map((tab, i) => (
                  <React.Fragment key={tab}>
                    {i > 0 && <span className="opacity-40">|</span>}
                    <button type="button" aria-pressed={fullScreenTab === tab} className={fullScreenTab === tab ? 'font-extrabold' : 'opacity-60'} onClick={() => {
                      if (tab === 'Following') {
                        if (!followedVideos.length) { showToast('No videos from people you follow yet.'); return; }
                        if (!followedVideos.some((p) => p.id === activeVideo.id)) setFullScreenVideoPostId(followedVideos[0].id);
                      }
                      setFullScreenTab(tab);
                    }}>{tab}</button>
                  </React.Fragment>
                ))}
              </div>
              <select aria-label="Playback speed" value={videoPlaybackSpeed} onChange={(e) => {
                const spd = Number(e.target.value);
                setVideoPlaybackSpeed(spd);
                const el = document.getElementById('discovery-fullscreen-video') as HTMLVideoElement | null;
                if (el) el.playbackRate = spd;
              }} className="rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xl">
                {[0.5, 1, 1.25, 1.5, 2].map((n) => <option key={n} value={n} className="text-black">{n}x</option>)}
              </select>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-16 z-10 bg-gradient-to-t from-black/70 to-transparent p-4 pr-24 pt-12">
              <button type="button" onClick={() => { setFullScreenVideoPostId(null); openUserProfile(vUid); }} className="pointer-events-auto flex items-center gap-2 text-base font-bold">
                {vAuthor?.avatar_url && <img src={vAuthor.avatar_url} alt="" className="h-11 w-11 rounded-full border border-white/60 object-cover" />}
                {vAuthor?.full_name || vAuthor?.handle || 'Creator'}
                {vAuthor?.is_verified && <BlipNuviaVerifiedBadge size={14} />}
              </button>
              {vCaption && <p className="pointer-events-auto mt-2 max-h-16 overflow-y-auto break-words text-[13px]">{vCaption}</p>}
              <div className="pointer-events-auto mt-2 flex flex-wrap gap-2">
                {vTags.map((t) => <button key={t} type="button" onClick={() => { setFullScreenVideoPostId(null); setSearchQuery(`#${t}`); setScreen('discover'); }} className="rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xl">{t}</button>)}
              </div>
            </div>
            <div className={`absolute right-0 top-1/2 z-20 flex -translate-y-1/2 items-center transition-transform duration-300 motion-reduce:transition-none ${postDrawerOpen ? 'translate-x-0' : 'translate-x-[68px]'}`}>
              <button type="button" aria-label={postDrawerOpen ? 'Hide actions' : 'Show actions'} aria-expanded={postDrawerOpen} onClick={togglePostDrawer} className="flex h-16 w-6 items-center justify-center rounded-l-xl bg-black/40 backdrop-blur-xl">
                <span className="h-9 w-1 rounded-full bg-white/70" />
              </button>
              <div className={`flex w-[68px] flex-col items-center gap-3 rounded-l-[28px] border border-white/15 bg-black/40 py-4 text-[11px] font-semibold backdrop-blur-xl ${postDrawerOpen ? '' : 'invisible'}`}>
                <button type="button" aria-label="Like" aria-pressed={vLiked} onClick={() => handleToggleLike(activeVideo.id)} className="flex flex-col items-center gap-0.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10"><Heart size={19} className={vLiked ? 'fill-[#3FBF8F] text-[#3FBF8F]' : ''} /></span>
                  {likes.filter((l) => l.post_id === activeVideo.id).length}
                </button>
                <button type="button" aria-label="Comment" onClick={() => { setFullScreenVideoPostId(null); setOpenCommentsPostId(activeVideo.id); }} className="flex flex-col items-center gap-0.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10"><MessageCircle size={19} /></span>
                  {comments.filter((c) => c.post_id === activeVideo.id).length}
                </button>
                <button type="button" aria-label="Save" aria-pressed={vSaved} onClick={() => handleToggleSave(activeVideo.id)} className="flex flex-col items-center gap-0.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10"><Bookmark size={19} className={vSaved ? 'fill-[#3FBF8F] text-[#3FBF8F]' : ''} /></span>
                  {vSaved ? 'Saved' : 'Save'}
                </button>
                <button type="button" aria-label="Share" onClick={() => setShareModalPost(activeVideo)} className="flex flex-col items-center gap-0.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10"><Share2 size={18} /></span>
                  Share
                </button>
                <button type="button" disabled={downloadingPostId === activeVideo.id} onClick={() => handleDownloadMedia(activeVideo)} className="text-[10px]">{downloadingPostId === activeVideo.id ? 'Saving...' : 'Download'}</button>
              </div>
            </div>
            <div className="absolute left-4 top-[calc(env(safe-area-inset-top)+64px)] z-10 flex gap-2">
              {currentIndex > 0 && <button type="button" onClick={() => setFullScreenVideoPostId(videoPosts[currentIndex - 1].id)} className="rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xl">Prev</button>}
              {currentIndex >= 0 && currentIndex < videoPosts.length - 1 && <button type="button" onClick={() => setFullScreenVideoPostId(videoPosts[currentIndex + 1].id)} className="rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xl">Next</button>}
            </div>
          </div>
        );
      })()}
      {/* MODAL: ENHANCED VIDEO & CONTENT SHARE SHEET */}
      {shareModalPost && (() => {
        const shareUrl =
          typeof window !== 'undefined'
            ? `${window.location.origin}/?post=${shareModalPost.id}`
            : '';
        const shareTitle =
          shareModalPost.title || shareModalPost.body || 'Check this out on BLIPNUVIA';
        return (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-5 space-y-3.5 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[rgb(var(--bn-text))]">Share Content</h3>
                <button
                  type="button"
                  onClick={() => setShareModalPost(null)}
                  className="h-8 w-8 rounded-full bg-[rgb(var(--bn-text)/0.1)] text-[rgb(var(--bn-text))] flex items-center justify-center"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard?.writeText(shareUrl);
                    showToast('Direct post link copied!');
                    setShareModalPost(null);
                  }}
                  className="p-3 rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] hover:border-[rgb(var(--bn-jade))] font-bold text-[rgb(var(--bn-text))] text-left"
                >
                  🔗 Copy Link
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${shareTitle} ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShareModalPost(null)}
                  className="p-3 rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] hover:border-[rgb(var(--bn-jade))] font-bold text-[rgb(var(--bn-text))] text-left block"
                >
                  💬 Share to WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMsgBody(`Check out this post: ${shareUrl}`);
                    setShareModalPost(null);
                    setScreen('inbox');
                  }}
                  className="p-3 rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] hover:border-[rgb(var(--bn-jade))] font-bold text-[rgb(var(--bn-text))] text-left"
                >
                  ✉️ Send in BlipNuvia DM
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await handleSharePost(shareModalPost);
                    setShareModalPost(null);
                  }}
                  className="p-3 rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] hover:border-[rgb(var(--bn-jade))] font-bold text-[rgb(var(--bn-text))] text-left"
                >
                  📲 Device Share Sheet
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {/* MODAL: BLIPNUVIA QR & SHARE IDENTITY */}
      {showQrModal && (
        <div className="fixed inset-0 z-[97] flex h-[100dvh] min-h-[100svh] w-full flex-col overflow-y-auto overscroll-contain bg-[rgb(var(--bn-bg))] px-5 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1rem)]" role="dialog" aria-modal="true" aria-label="BLIPNUVIA QR Identity">
          <header className="mx-auto flex w-full max-w-2xl items-center justify-between border-b border-[rgb(var(--bn-line))] py-4">
            <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[rgb(var(--bn-jade))]">BLIPNUVIA IDENTITY</p><h2 className="mt-1 text-xl font-extrabold text-[rgb(var(--bn-text))]">Your QR code</h2></div>
            <button type="button" onClick={() => { setShowQrModal(false); setShowQrScanner(false); }} aria-label="Close QR identity" className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--bn-line))] text-[rgb(var(--bn-text))]"><X size={18}/></button>
          </header>
          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-5 py-6 text-center">
            <div className="flex w-full rounded-full border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-1">
              <button type="button" onClick={() => setShowQrScanner(false)} className={`flex-1 rounded-full px-4 py-3 text-sm font-bold ${!showQrScanner ? 'bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]' : 'text-[rgb(var(--bn-text))]'}`}>My QR code</button>
              <button type="button" onClick={() => { setQrScanResult(''); setShowQrScanner(true); }} className={`flex-1 rounded-full px-4 py-3 text-sm font-bold ${showQrScanner ? 'bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))]' : 'text-[rgb(var(--bn-text))]'}`}>Scan QR code</button>
            </div>
            {!showQrScanner ? (
              <>
                <div className="w-full rounded-[2rem] border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[rgb(var(--bn-muted))]">PERSONAL BLIPNUVIA ID</p>
                  <h3 className="mt-2 text-2xl font-black text-[rgb(var(--bn-text))]">{currentUserProfile?.full_name || currentUserProfile?.handle || 'BLIPNUVIA Member'}</h3>
                  <p className="mt-1 text-sm text-[rgb(var(--bn-jade))]">@{currentUserProfile?.handle || 'member'}</p>
                  <div className="mx-auto mt-5 flex h-64 w-64 max-w-full items-center justify-center rounded-2xl bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&color=${qrAccent}&bgcolor=FFFFFF&data=${encodeURIComponent(typeof window !== 'undefined' && userId ? `${window.location.origin}/?profile=${userId}` : '')}`} alt={`${currentUserProfile?.handle || 'Member'} BLIPNUVIA QR code`} className="h-full w-full object-contain"/>
                  </div>
                  <p className="mt-3 text-xs text-[rgb(var(--bn-text))]">{currentUserProfile?.handle ? `${currentUserProfile.handle} QR Code` : 'Your BLIPNUVIA QR Code'}</p>
                  <div className="mt-4 flex items-center justify-center gap-3">
                    {(['00E5FF','8B5CF6','F59E0B'] as const).map((color) => <button key={color} type="button" aria-label={`Set QR colour ${color}`} onClick={() => setQrAccent(color)} className={`h-8 w-8 rounded-full border-2 ${qrAccent === color ? 'border-[rgb(var(--bn-text))] ring-2 ring-[rgb(var(--bn-jade)/0.5)]' : 'border-transparent'}`} style={{backgroundColor:`#${color}`}}/>)}
                  </div>
                </div>
                <div className="grid w-full grid-cols-2 gap-3">
                  <button type="button" onClick={async () => { if (typeof window !== 'undefined' && userId) { const link = `${window.location.origin}/?profile=${userId}`; await navigator.clipboard?.writeText(link); showToast('Profile link copied!'); } }} className="rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] py-3 text-sm font-extrabold text-[rgb(var(--bn-on-jade))]">Copy profile link</button>
                  <button type="button" onClick={async () => { if (typeof window !== 'undefined' && userId) { const link = `${window.location.origin}/?profile=${userId}`; if (navigator.share) { try { await navigator.share({ title: `${currentUserProfile?.handle || 'My'} BLIPNUVIA QR identity`, url: link }); } catch { /* Share cancelled. */ } } else { await navigator.clipboard?.writeText(link); showToast('Profile link copied!'); } } }} className="rounded-full border border-[rgb(var(--bn-jade)/0.4)] py-3 text-sm font-bold text-[rgb(var(--bn-jade))]">Share identity</button>
                </div>
              </>
            ) : (
              <div className="w-full rounded-[2rem] border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-card))] p-4">
                <h3 className="mb-3 text-left text-base font-extrabold text-[rgb(var(--bn-text))]">Scan a member QR code</h3>
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-black">
                  <video ref={qrVideoRef} muted playsInline className="h-full w-full object-cover"/>
                  <div className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-[rgb(var(--bn-jade))] shadow-[0_0_24px_rgb(var(--bn-jade)/0.25)]"/>
                </div>
                <p className="mt-3 text-left text-xs text-[rgb(var(--bn-text))]">{qrScanResult || 'Allow camera access and point the camera at a BLIPNUVIA QR code.'}</p>
                <button type="button" onClick={() => { setShowQrScanner(false); setQrScanResult(''); }} className="mt-4 w-full rounded-full border border-[rgb(var(--bn-jade)/0.4)] py-3 text-sm font-bold text-[rgb(var(--bn-jade))]">Stop scanning</button>
              </div>
            )}
          </div>
        </div>
      )}
      {/* MODAL: CONTENT / USER REPORT MODAL */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReport}
            className="w-full max-w-sm rounded-3xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-5 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">Report {reportTarget.label}</h3>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-text))]"
              >
                <X size={16} />
              </button>
            </div>
            <textarea
              rows={3}
              required
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Describe the issue (spam, impersonation, copyright, harassment)..."
              className="w-full rounded-2xl bg-[rgb(var(--bn-bg)/0.8)] border border-[rgb(var(--bn-line))] p-3 text-[rgb(var(--bn-text))]"
            />
            <button
              type="submit"
              disabled={submittingReport}
              className="w-full py-2.5 rounded-full bg-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] font-extrabold disabled:opacity-50"
            >
              {submittingReport ? 'Submitting...' : 'Submit Report'}
            </button>
          </form>
        </div>
      )}
      {deleteAccountOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-red-500/40 bg-[rgb(var(--bn-card))] p-5">
            <h3 className="text-base font-extrabold text-[rgb(var(--bn-text))]">Permanently Delete Account</h3>
            <p className="text-xs text-[rgb(var(--bn-text))]">This action removes your account and associated content from active systems after confirmation. Limited encrypted backups or security/legal records may be retained where required. This cannot be undone.</p>
            <label className="block text-xs text-[rgb(var(--bn-text))]">Type DELETE to confirm<input value={deleteAccountText} onChange={(event) => setDeleteAccountText(event.target.value)} className="mt-2 w-full rounded-xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg))] px-3 py-2 text-[rgb(var(--bn-text))]" /></label>
            <div className="flex justify-end gap-2"><button type="button" onClick={() => { setDeleteAccountOpen(false); setDeleteAccountText(''); }} className="rounded-full border border-[rgb(var(--bn-line))] px-4 py-2 text-xs text-[rgb(var(--bn-text))]">Cancel</button><button type="button" disabled={deleteAccountText !== 'DELETE' || deleteAccountBusy} onClick={handleDeleteAccount} className="rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-40">{deleteAccountBusy ? 'Deleting...' : 'Confirm Permanent Deletion'}</button></div>
          </div>
        </div>
      )}
      {/* MODAL 10: SWITCH ACCOUNT MODAL */}
      {showSwitchAccountModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[rgb(var(--bn-card))] border border-[rgb(var(--bn-line))] p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[rgb(var(--bn-text))]">Switch Account</h3>
              <button
                type="button"
                onClick={() => setShowSwitchAccountModal(false)}
                className="text-[rgb(var(--bn-muted))] hover:text-[rgb(var(--bn-text))]"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-[rgb(var(--bn-text))]">
              Currently signed in as <strong>{userEmail || 'Guest'}</strong>.
            </p>
            {savedAccounts.length > 0 && (
              <div className="space-y-2">
                <p className="font-bold text-[rgb(var(--bn-jade))]">Saved accounts on this device</p>
                {savedAccounts.map((account) => (
                  <button key={account.email} type="button" onClick={async () => {
                    setShowSwitchAccountModal(false);
                    await handleSignOut();
                    setAuthEmail(account.email);
                    setAuthPassword('');
                    setAuthMode('signin');
                    setShowAuthModal(true);
                  }} className="w-full rounded-xl border border-[rgb(var(--bn-line))] bg-[rgb(var(--bn-bg))] px-3 py-2 text-left text-xs text-[rgb(var(--bn-text))]">
                    <span className="block font-bold">{account.displayName}</span>
                    <span className="text-[rgb(var(--bn-muted))]">{account.email} · @{account.handle}</span>
                  </button>
                ))}
              </div>
            )}
            <button type="button" onClick={() => { setShowSwitchAccountModal(false); setAuthMode('signin'); setAuthEmail(''); setAuthPassword(''); setShowAuthModal(true); }}
              className="w-full rounded-full border border-[rgb(var(--bn-jade)/0.4)] px-3 py-2 text-xs font-bold text-[rgb(var(--bn-jade))]">Add Another Account</button>
            <button
              type="button"
              onClick={async () => {
                setShowSwitchAccountModal(false);
                await handleSignOut();
                setAuthMode('signin');
                setShowAuthModal(true);
              }}
              className="w-full py-2.5 rounded-full bg-gradient-to-r from-[rgb(var(--bn-jade))] to-[rgb(var(--bn-jade))] text-[rgb(var(--bn-on-jade))] font-bold"
            >
              Sign In With Another Account
            </button>
          </div>
        </div>
      )}
    {quickActionProfile && (
      <div className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black/70 px-5 backdrop-blur-sm" onClick={() => setQuickActionProfile(null)}>
        <div className="mb-5 text-center" onClick={(event) => event.stopPropagation()}>
          <h2 className="text-xl font-extrabold text-[rgb(var(--bn-text))]">{quickActionProfile.full_name || 'BLIPNUVIA user'}</h2>
          <p className="mt-1 text-sm text-[rgb(var(--bn-jade))]">@{quickActionProfile.handle || 'username'}</p>
        </div>
        <div className="h-52 w-52 overflow-hidden rounded-full border-2 border-[rgb(var(--bn-jade)/0.7)] bg-[rgb(var(--bn-card))] shadow-lg shadow-[rgb(var(--bn-jade)/0.2)]">
          {quickActionProfile.avatar_url ? <img src={quickActionProfile.avatar_url} alt={quickActionProfile.full_name || 'Avatar'} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-5xl font-black text-[rgb(var(--bn-text))]">{getInitials(quickActionProfile.full_name, quickActionProfile.handle)}</div>}
        </div>
        <div className="mt-6 flex items-center justify-center gap-3" onClick={(event) => event.stopPropagation()}>
          <button type="button" aria-label="Message" title="Message" onClick={() => openQuickMessage(quickActionProfile)} className="flex h-14 w-14 items-center justify-center rounded-full border border-[rgb(var(--bn-jade)/0.4)] bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-jade))]"><MessageCircle size={22}/></button>
          <button type="button" aria-label="Voice Call" title="Voice Call" onClick={() => openQuickCall(quickActionProfile, 'audio')} className="flex h-14 w-14 items-center justify-center rounded-full border border-[rgb(var(--bn-jade)/0.4)] bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-jade))]"><Phone size={22}/></button>
          <button type="button" aria-label="Video Call" title="Video Call" onClick={() => openQuickCall(quickActionProfile, 'video')} className="flex h-14 w-14 items-center justify-center rounded-full border border-[rgb(var(--bn-jade)/0.4)] bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-jade))]"><Video size={22}/></button>
          <button type="button" aria-label="Contact Info" title="Contact Info" onClick={() => { setContactInfoProfile(quickActionProfile); setQuickActionProfile(null); }} className="flex h-14 w-14 items-center justify-center rounded-full border border-[rgb(var(--bn-jade)/0.4)] bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-jade))]"><span className="text-xl font-black">i</span></button>
        </div>
        <button type="button" onClick={() => setQuickActionProfile(null)} className="mt-6 text-xs font-semibold text-[rgb(var(--bn-text))]">Close</button>
      </div>
    )}
    {contactInfoProfile && (
      <div className="fixed inset-0 z-[91] h-[100dvh] w-full overflow-y-auto bg-[rgb(var(--bn-bg))] px-4 pb-10 pt-[max(env(safe-area-inset-top),0.75rem)] text-[rgb(var(--bn-text))]">
        <header className="flex items-center justify-between border-b border-[rgb(var(--bn-jade)/0.2)] pb-4">
          <button type="button" onClick={() => { setContactInfoProfile(null); setQuickActionProfile(contactInfoProfile); }} aria-label="Back" className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--bn-jade)/0.2)] text-xl text-[rgb(var(--bn-jade))]">←</button>
          <h2 className="text-sm font-extrabold tracking-wide">CONTACT INFO</h2>
          <button type="button" aria-label="More options" onClick={() => setContactMenuOpen((value) => !value)} className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--bn-jade)/0.2)] text-xl text-[rgb(var(--bn-jade))]">⋮</button>
        </header>
        {contactMenuOpen && <div className="mt-2 flex justify-end"><button type="button" onClick={() => { setContactMenuOpen(false); setContactInfoProfile(null); }} className="rounded-xl border border-[rgb(var(--bn-jade)/0.2)] bg-[rgb(var(--bn-card))] px-4 py-2 text-xs">Close contact info</button></div>}
        <section className="flex flex-col items-center py-8 text-center">
          <div className="h-32 w-32 overflow-hidden rounded-full border-2 border-[rgb(var(--bn-jade)/0.7)] bg-[rgb(var(--bn-card))] shadow-lg shadow-[rgb(var(--bn-jade)/0.2)]">
            {contactInfoProfile.avatar_url ? <img src={contactInfoProfile.avatar_url} alt="" className="h-full w-full object-cover"/> : <div className="flex h-full w-full items-center justify-center text-4xl font-black">{getInitials(contactInfoProfile.full_name, contactInfoProfile.handle)}</div>}
          </div>
          <h3 className="mt-4 text-xl font-extrabold">{contactInfoProfile.full_name || 'BLIPNUVIA user'}</h3>
          <p className="mt-1 text-sm text-[rgb(var(--bn-jade))]">@{contactInfoProfile.handle || 'username'}</p>
          <p className="mt-1 text-xs text-[rgb(var(--bn-muted))]">{contactInfoProfile.is_online ? 'Active now' : 'BLIPNUVIA contact'}</p>
        </section>
        <div className="space-y-3">
          <div className="rounded-2xl border border-[rgb(var(--bn-jade)/0.2)] bg-[rgb(var(--bn-card)/0.8)] p-4">
            <div className="flex items-center justify-between"><h4 className="text-sm font-bold">Media, Links & Docs</h4><span className="text-xs text-[rgb(var(--bn-jade))]">{messages.filter((message) => message.sender_id === contactInfoProfile.id || (message.sender_id === userId && message.recipient_handle.toLowerCase() === (contactInfoProfile.handle || '').toLowerCase())).length} items</span></div>
            <div className="mt-3 flex gap-2"><span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-jade))]"><ImageIcon/></span><span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-jade))]"><Film/></span><span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[rgb(var(--bn-card))] text-[rgb(var(--bn-jade))]"><FileText/></span></div>
          </div>
          {[
            ['Manage Storage', 'Review shared media and files for this conversation.'],
            ['Media Visibility', 'Control how shared media appears in this chat.'],
            ['Disappearing Messages', 'Choose a message-retention duration.'],
          ].map(([heading, description]) => <button key={heading} type="button" onClick={() => showToast(`${heading} settings are coming soon.`)} className="w-full rounded-2xl border border-[rgb(var(--bn-jade)/0.2)] bg-[rgb(var(--bn-card)/0.8)] p-4 text-left"><span className="block text-sm font-bold">{heading}</span><span className="mt-1 block text-xs text-[rgb(var(--bn-muted))]">{description}</span></button>)}
          <div className="flex items-center justify-between rounded-2xl border border-[rgb(var(--bn-jade)/0.2)] bg-[rgb(var(--bn-card)/0.8)] p-4"><div><p className="text-sm font-bold">Chat Lock</p><p className="mt-1 text-xs text-[rgb(var(--bn-muted))]">Lock this conversation on this device.</p></div><button type="button" role="switch" aria-checked={Boolean(contactChatLocked[contactInfoProfile.id])} onClick={() => setContactChatLocked((state) => ({ ...state, [contactInfoProfile.id]: !state[contactInfoProfile.id] }))} className={`relative h-7 w-12 rounded-full transition ${contactChatLocked[contactInfoProfile.id] ? 'bg-[rgb(var(--bn-jade))]' : 'bg-[rgb(var(--bn-line))]'}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${contactChatLocked[contactInfoProfile.id] ? 'left-6' : 'left-1'}`}/></button></div>
          <button type="button" onClick={() => setContactChatRestricted((state) => ({ ...state, [contactInfoProfile.id]: !state[contactInfoProfile.id] }))} className="w-full rounded-2xl border border-[rgb(var(--bn-jade)/0.2)] bg-[rgb(var(--bn-card)/0.8)] p-4 text-left"><span className="text-sm font-bold">Restricted Chat</span><span className="mt-1 block text-xs text-[rgb(var(--bn-muted))]">{contactChatRestricted[contactInfoProfile.id] ? 'Restricted on this device' : 'Limit this conversation on this device'}</span></button>
          <button type="button" onClick={() => { const handle = (contactInfoProfile.handle || '').toLowerCase(); setFavouriteChats((current) => current.includes(handle) ? current.filter((item) => item !== handle) : [...current, handle]); }} className="w-full rounded-2xl border border-[rgb(var(--bn-jade)/0.2)] bg-[rgb(var(--bn-card)/0.8)] p-4 text-left text-sm font-bold">{favouriteChats.includes((contactInfoProfile.handle || '').toLowerCase()) ? 'Remove from Favourites' : 'Add to Favourites'}</button>
          <button type="button" onClick={async () => { const handle = (contactInfoProfile.handle || '').toLowerCase(); if (supabase && userId) { const { error } = await supabase.from('messages').delete().or(`and(sender_id.eq.${userId},recipient_handle.eq.${handle}),and(sender_id.eq.${contactInfoProfile.id},recipient_handle.eq.${(currentUserProfile?.handle || '').toLowerCase()})`); if (error) { showToast(error.message); return; } } setMessages((current) => current.filter((message) => !(message.sender_id === contactInfoProfile.id || (message.sender_id === userId && message.recipient_handle.toLowerCase() === handle)))); setContactInfoProfile(null); showToast('Chat cleared.'); }} className="w-full rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-left text-sm font-bold text-[rgb(var(--bn-danger))]">Clear Chat</button>
        </div>
      </div>
    )}
    {goLiveOpen && supabase && userId && (
      <GoLiveModal
        supabase={supabase}
        currentUserId={userId}
        onClose={() => setGoLiveOpen(false)}
        onSessionCreated={(created) => {
          setGoLiveOpen(false);
          setActiveLiveSession(created);
        }}
      />
    )}
    {activeLiveSession && supabase && userId && (
      <LiveRoomOverlay
        supabase={supabase}
        currentUserId={userId}
        session={activeLiveSession}
        getAccessToken={async () => {
          const { data } = await supabase.auth.getSession();
          return data.session?.access_token ?? null;
        }}
        onClose={() => setActiveLiveSession(null)}
      />
    )}
    {userId && contactInfoFor && profileMap[contactInfoFor] && <ContactInfo userId={userId} person={profileMap[contactInfoFor]!} onClose={() => setContactInfoFor(null)} onMessage={() => setContactInfoFor(null)} />}
    <BlipCallOverlay
      renderContactInfo={(peerId, close) => userId && profileMap[peerId] ? <ContactInfo userId={userId} person={profileMap[peerId]!} onClose={close} onMessage={close} /> : null}
      currentUserId={userId || ''}
      activeCall={activeCall}
      peerName={(activeCall ? profileMap[activeCall.caller_id === userId ? activeCall.callee_id : activeCall.caller_id]?.full_name || profileMap[activeCall.caller_id === userId ? activeCall.callee_id : activeCall.caller_id]?.handle || 'BLIPNUVIA user' : (handleToProfileMap[activeConversationHandle.toLowerCase()]?.full_name || handleToProfileMap[activeConversationHandle.toLowerCase()]?.handle || 'BLIPNUVIA user'))}
      getAccessToken={getCallAccessToken}
      onAccept={acceptCall}
      onDecline={declineCall}
      onHangUp={hangUpCall}
    />
    </div>
  );
}
 