// app/page.tsx
 
 
'use client';
 
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { BlipCallOverlay, type CallSessionRecord } from '@/components/BlipCallOverlay';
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
  { id: 'pitch-black', label: 'Pitch Black', className: 'bg-[#000000]' },
  {
    id: 'neon-dusk',
    label: 'Cyan Dusk',
    className: 'bg-[radial-gradient(circle_at_top_right,rgba(0,229,255,0.22),#000000_65%)]',
  },
  {
    id: 'cyber-violet',
    label: 'Ocean Blue',
    className: 'bg-[radial-gradient(circle_at_bottom_left,rgba(8,123,189,0.25),#000000_68%)]',
  },
  {
    id: 'magenta-aura',
    label: 'BlipNuvia Aura',
    className:
      'bg-[linear-gradient(160deg,rgba(0,229,255,0.16)_0%,#090909_48%,rgba(8,123,189,0.20)_100%)]',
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
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#087BBD" />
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
      className={`${dims} rounded-full bg-gradient-to-tr from-[#00E5FF] to-[#087BBD] ring-2 ring-[#000000] shadow-[0_0_8px_rgba(0,229,255,0.75)] inline-block shrink-0`}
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
        className="relative rounded-2xl p-[1.5px] bg-gradient-to-br from-[#00E5FF] via-[#00B8E6] to-[#087BBD] shadow-[0_0_18px_rgba(0,229,255,0.25)] flex-shrink-0"
      >
        <div className="h-full w-full rounded-[14.5px] bg-[#000000] flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(0,229,255,0.28),transparent_68%)]" />
          <svg
            viewBox="0 0 64 64"
            className="relative z-10 h-7 w-7 overflow-visible"
            role="img"
            aria-label="BlipNuvia Orbital B — Official Brand Symbol"
          >
            <defs>
              <linearGradient id="blipNuviaOrbitalGrad" x1="8%" y1="8%" x2="92%" y2="92%">
                <stop offset="0%" stopColor="#00E5FF" />
                <stop offset="55%" stopColor="#00B8E6" />
                <stop offset="100%" stopColor="#087BBD" />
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
              fill="#00E5FF"
              filter="url(#blipNuviaOrbitalGlow)"
            />
          </svg>
        </div>
      </div>
      {!iconOnly && (
        <div className="flex min-w-0 flex-col gap-0.5 leading-none">
          <div className="flex items-center gap-1.5">
            <span className="blipnuvia-manrope text-base sm:text-lg leading-none font-extrabold tracking-wide text-[#FFFFFF]">
              BLIPNUVIA
            </span>
          </div>
          <span className="whitespace-nowrap text-[10px] leading-tight font-medium tracking-[0.06em] text-[#00E5FF]">
            Connect • Belong
          </span>
        </div>
      )}
    </div>
  );
}
 
function BlipNuviaBrandMark() {
  return <BlipNuviaOrbitalBLogo />;
}
 
function BlipNuviaAIRobot({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'lg' ? 'h-20 w-20' : size === 'sm' ? 'h-10 w-10' : 'h-14 w-14';
  return (
    <div
      className={`${dims} rounded-2xl p-[1.5px] bg-gradient-to-br from-[#00E5FF] via-[#00B8E6] to-[#087BBD] shadow-[0_6px_20px_rgba(0,229,255,0.32)] flex-shrink-0`}
    >
      <div className="h-full w-full rounded-[14.5px] bg-[#071923] flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="h-4/5 w-4/5" aria-label="BlipNuvia AI Assistant">
          <line x1="32" y1="6" x2="32" y2="14" stroke="#087BBD" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="5" r="3.5" fill="#00E5FF" />
          <rect x="6" y="25" width="6" height="14" rx="3" fill="#00E5FF" />
          <rect x="52" y="25" width="6" height="14" rx="3" fill="#087BBD" />
          <rect x="12" y="15" width="40" height="32" rx="12" fill="#0B1720" stroke="#00E5FF" strokeWidth="1.5" />
          <rect x="17" y="21" width="30" height="17" rx="8" fill="#000000" />
          <circle cx="25.5" cy="29.5" r="3" fill="#00E5FF" />
          <circle cx="38.5" cy="29.5" r="3" fill="#087BBD" />
          <circle cx="26.5" cy="28.5" r="1.2" fill="#FFFFFF" />
          <circle cx="39.5" cy="28.5" r="1.2" fill="#FFFFFF" />
          <path
            d="M27 41 Q32 44.5 37 41"
            fill="none"
            stroke="#00B8E6"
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
          className="text-[#00E5FF] font-semibold hover:underline"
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
          className="text-[#087BBD] font-semibold hover:underline"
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
 
export default function BlipNuviaApp() {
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
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [liveNotifications, setLiveNotifications] = useState<NotificationItem[]>([]);
  const [connectionRequests, setConnectionRequests] = useState<Array<Record<string, unknown> & { id: string }>>([]);
  const [activeCall, setActiveCall] = useState<CallSessionRecord | null>(null);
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
  const [profileTab, setProfileTab] = useState<
    'posts' | 'videos' | 'saved' | 'liked' | 'photos' | 'communities' | 'about' | 'private' | 'reposts'
  >('posts');
  const [followModalMode, setFollowModalMode] = useState<'followers' | 'following' | null>(null);
  const [followModalTargetId, setFollowModalTargetId] = useState<string | null>(null);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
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
  const [conversationFilter, setConversationFilter] = useState<'all' | 'unread' | 'starred' | 'archived' | 'favourites'>('all');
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
      const primaryMediaUrl = uploadedUrls[0] || postMediaUrl.trim() || null;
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
          media_urls: uploadedUrls.length > 0 ? uploadedUrls : primaryMediaUrl ? [primaryMediaUrl] : null,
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
            ctx.strokeStyle = '#00E5FF';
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
          title: null,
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
      alert(err instanceof Error ? err.message : 'Failed to publish video.');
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
    if (targetHandle && 