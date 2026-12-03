'use client';
 
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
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
  Video,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Edit3,
  Eye,
  Lock,
  Globe,
  FileText,
  X,
  Upload,
  Building2,
  Briefcase,
  Award,
  UserCheck,
  ShieldCheck,
  ChevronRight,
  BarChart3,
  Film,
  Gem,
  Wallet,
  Settings as SettingsIcon,
} from 'lucide-react';
 
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;
 
type Screen =
  | 'home'
  | 'discover'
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
  | 'community_detail';
 
type HomeTab = 'For You' | 'Following' | 'Communities' | 'Explore';
type ProfileType = 'Personal' | 'Creator' | 'Business' | 'Professional';
type SearchCategory =
  | 'Top'
  | 'People and Creators'
  | 'Posts'
  | 'Videos'
  | 'Photos'
  | 'Topics'
  | 'Communities'
  | 'Businesses';
 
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
  created_at?: string;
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
  created_at: string;
}
 
interface CommunityMember {
  id: number;
  community_id: number;
  user_id: string;
  role: string;
  created_at: string;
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
  visibility?: 'public' | 'followers' | 'private' | string | null;
  community_id: number | null;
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
  savedAt: string;
}
 
function DiscoveryBrandMark() {
  return (
    <div className="flex items-center gap-3 select-none">
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @import url('https://fonts.googleapis.com/css2?family=Grand+Hotel&display=swap');
            .discovery-cursive {
              font-family: 'Grand Hotel', cursive;
            }
          `,
        }}
      />
      {/* Glowing Futuristic Discovery Logo */}
      <div className="relative h-11 w-11 rounded-2xl p-[1.5px] bg-gradient-to-br from-[#FF1493] via-[#EC008C] to-[#8B2CFF] discovery-logo-glow flex-shrink-0">
        <div className="h-full w-full rounded-[14.5px] bg-[#000000] flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,20,147,0.35),transparent_68%)]" />
          <svg
            viewBox="0 0 64 64"
            className="relative z-10 h-7 w-7 overflow-visible"
            role="img"
            aria-label="Discovery glowing futuristic logo"
          >
            <defs>
              <linearGradient id="discGlowingRibbon" x1="10%" y1="10%" x2="90%" y2="90%">
                <stop offset="0%" stopColor="#FF1493" />
                <stop offset="50%" stopColor="#EC008C" />
                <stop offset="100%" stopColor="#8B2CFF" />
              </linearGradient>
              <filter id="discLogoOuterGlow" x="-45%" y="-45%" width="190%" height="190%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M16 11 H31 C45.5 11 53 19.5 53 32 C53 44.5 45.5 53 31 53 H16 C13.8 53 12 51.2 12 49 V15 C12 12.8 13.8 11 16 11 Z"
              fill="none"
              stroke="url(#discGlowingRibbon)"
              strokeWidth="6.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#discLogoOuterGlow)"
            />
            <path
              d="M21.5 20.5 H30.5 C38.8 20.5 43.2 25.2 43.2 32 C43.2 38.8 38.8 43.5 30.5 43.5 H21.5 Z"
              fill="#FF1493"
              fillOpacity="0.22"
              stroke="#8B2CFF"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle
              cx="49"
              cy="15"
              r="3.2"
              fill="#FF1493"
              filter="url(#discLogoOuterGlow)"
            />
          </svg>
        </div>
      </div>
      {/* Cursive Script Wordmark + Tagline */}
      <div className="flex min-w-0 flex-col gap-1 leading-none">
        <span className="discovery-cursive text-[29px] leading-[0.95] font-normal tracking-normal text-white drop-shadow-[0_2px_10px_rgba(237,91,145,0.30)]">
          Discovery
        </span>
        <span className="whitespace-nowrap text-[9px] leading-tight font-semibold tracking-[0.04em] text-[#FF1493]">
          Discover · Connect · Belong
        </span>
      </div>
    </div>
  );
}
 
function DiscoveryAIRobot({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'lg' ? 'h-20 w-20' : size === 'sm' ? 'h-10 w-10' : 'h-14 w-14';
  return (
    <div
      className={`${dims} rounded-2xl p-[1.5px] bg-gradient-to-br from-[#ED5B91] via-[#F9A8D4] to-[#071D49] shadow-[0_6px_20px_rgba(237,91,145,0.3)] flex-shrink-0`}
    >
      <div className="h-full w-full rounded-[14.5px] bg-white/90 backdrop-blur-md flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="h-4/5 w-4/5" aria-label="Discovery AI Assistant">
          <line x1="32" y1="6" x2="32" y2="14" stroke="#071D49" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="5" r="3.5" fill="#ED5B91" />
          <rect x="6" y="25" width="6" height="14" rx="3" fill="#ED5B91" />
          <rect x="52" y="25" width="6" height="14" rx="3" fill="#ED5B91" />
          <rect x="12" y="15" width="40" height="32" rx="12" fill="#071D49" />
          <rect x="17" y="21" width="30" height="17" rx="8" fill="#FFFFFF" />
          <circle cx="25.5" cy="29.5" r="3" fill="#071D49" />
          <circle cx="38.5" cy="29.5" r="3" fill="#071D49" />
          <circle cx="26.5" cy="28.5" r="1.2" fill="#ED5B91" />
          <circle cx="39.5" cy="28.5" r="1.2" fill="#ED5B91" />
          <path
            d="M27 41 Q32 44.5 37 41"
            fill="none"
            stroke="#ED5B91"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
 
function getInitials(name?: string | null, handle?: string | null) {
  const source = (name || handle || 'D').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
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
 
export default function DiscoveryApp() {
  const [screen, setScreen] = useState<Screen>('home');
  const [homeTab, setHomeTab] = useState<HomeTab>('For You');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState<SearchCategory>('Top');
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [liveSearchLoading, setLiveSearchLoading] = useState(false);
  const [liveSearchData, setLiveSearchData] = useState<{
    summary: string;
    relatedSearches: string[];
    items: Array<{
      title: string;
      snippet: string;
      category?: string;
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
    const q = debouncedSearchQuery;
    if (screen !== 'discover' || q.length < 2) {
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
          } else if (isQuotaLike) {
            // Suppress raw quota/429 error banners and show matching local items instead
            setLiveSearchData({
              summary: '',
              relatedSearches: [],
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
          const msg = err instanceof Error ? err.message : '';
          if (err instanceof DOMException && err.name === 'AbortError') return;
          if (/quota|exceeded|429|rate[- ]?limit/i.test(msg)) {
            setLiveSearchData({ summary: '', relatedSearches: [], items: [] });
          } else {
            setLiveSearchData({ summary: '', relatedSearches: [], items: [] });
          }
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
 
  const feedTouchStart = useRef<{ x: number; y: number } | null>(null);
  const homeTabs: HomeTab[] = ['For You', 'Following', 'Explore', 'Communities'];
 
  function handleFeedTouchStart(event: React.TouchEvent<HTMLElement>) {
    if (screen !== 'home' || event.touches.length !== 1) return;
    feedTouchStart.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  }
 
  function handleFeedTouchEnd(event: React.TouchEvent<HTMLElement>) {
    const start = feedTouchStart.current;
    feedTouchStart.current = null;
    if (!start || screen !== 'home' || event.changedTouches.length !== 1) return;
    const target = event.target as HTMLElement;
    if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (
      target.closest('.overflow-x-auto') &&
      !target.closest('[data-feed-tab-strip="true"]')
    )
      return;
    const deltaX = event.changedTouches[0].clientX - start.x;
    const deltaY = event.changedTouches[0].clientY - start.y;
    if (Math.abs(deltaX) < 55 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
    setHomeTab((currentTab) => {
      const currentIndex = homeTabs.indexOf(currentTab);
      const nextIndex = Math.max(
        0,
        Math.min(homeTabs.length - 1, currentIndex + (deltaX < 0 ? 1 : -1))
      );
      const nextTab = homeTabs[nextIndex];
      if (nextTab !== 'Communities') setSelectedCommunityId(null);
      return nextTab;
    });
  }
 
  // Auth & User State
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authHandle, setAuthHandle] = useState('');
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
  const [communities, setCommunities] = useState<Community[]>([]);
  const [communityMembers, setCommunityMembers] = useState<CommunityMember[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [dbError, setDbError] = useState('');
 
  // Composer & Story Modal (Real File Upload + Camera + Drafts + Visibility)
  const [showComposer, setShowComposer] = useState(false);
  const [composerMode, setComposerMode] = useState<'post' | 'story'>('post');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postTag, setPostTag] = useState('Community');
  const [postType, setPostType] = useState<'text' | 'photo' | 'video'>('text');
  const [postVisibility, setPostVisibility] = useState<'public' | 'followers' | 'private'>('public');
  const [postMediaUrl, setPostMediaUrl] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [postCommunityId, setPostCommunityId] = useState<string>('');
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
 
  // Public Profile & Social Modals
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const [profileTab, setProfileTab] = useState<'posts' | 'photos' | 'videos' | 'communities' | 'about' | 'saved'>('posts');
  const [followModalMode, setFollowModalMode] = useState<'followers' | 'following' | null>(null);
  const [followModalTargetId, setFollowModalTargetId] = useState<string | null>(null);
  const [shareToast, setShareToast] = useState<string>('');
 
  // Comments & Replies & Post Menu
  const [openCommentsPostId, setOpenCommentsPostId] = useState<number | null>(null);
  const [openMenuPostId, setOpenMenuPostId] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');
  const [replyingToCommentId, setReplyingToCommentId] = useState<number | null>(null);
 
  // Messages (Conversations + Attachments)
  const [activeConversationHandle, setActiveConversationHandle] = useState<string>('');
  const [msgRecipientHandle, setMsgRecipientHandle] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgAttachmentFile, setMsgAttachmentFile] = useState<File | null>(null);
  const [sendingMsg, setSendingMsg] = useState(false);
  const msgFileInputRef = useRef<HTMLInputElement | null>(null);
 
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
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedBanner, setSettingsSavedBanner] = useState('');
 
  // Discovery AI State (Text + Image Upload/Camera + Voice Audio Recording)
  const [aiMessages, setAiMessages] = useState<
    { role: 'user' | 'assistant'; text: string; imagePreview?: string; hasAudio?: boolean }[]
  >([]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiImageFile, setAiImageFile] = useState<File | null>(null);
  const [aiImagePreview, setAiImagePreview] = useState<string>('');
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const aiImageInputRef = useRef<HTMLInputElement | null>(null);
  const aiCameraInputRef = useRef<HTMLInputElement | null>(null);
 
  // Video Editor Preview State (Client-side real preview of selected local video)
  const [editorVideoFile, setEditorVideoFile] = useState<File | null>(null);
  const [editorVideoPreview, setEditorVideoPreview] = useState<string>('');
  const [editorCaption, setEditorCaption] = useState('');
  const editorInputRef = useRef<HTMLInputElement | null>(null);
 
  const profileMap = useMemo(() => {
    const map: Record<string, Profile> = {};
    profiles.forEach((p) => {
      map[p.id] = p;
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
 
  const currentUserProfile = userId ? profileMap[userId] || null : null;
 
  // Load saved drafts from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('discovery_post_drafts');
      if (raw) setDrafts(JSON.parse(raw));
    } catch {
      // Ignore storage errors
    }
  }, []);
 
  function saveDraftsToStorage(nextDrafts: PostDraft[]) {
    setDrafts(nextDrafts);
    try {
      localStorage.setItem('discovery_post_drafts', JSON.stringify(nextDrafts));
    } catch {
      // Ignore storage errors
    }
  }
 
  async function uploadFileToSupabaseStorage(file: File, folder: string): Promise<string> {
    if (!supabase || !userId) {
      throw new Error('Sign in required to upload media.');
    }
    const ext = file.name.split('.').pop() || 'bin';
    const safeName = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from('discovery-media')
      .upload(safeName, file, {
        cacheControl: '3600',
        upsert: false,
      });
 
    if (uploadErr) {
      throw new Error(
        `Storage upload failed (${uploadErr.message}). Ensure the "discovery-media" public bucket and policies exist in Supabase.`
      );
    }
 
    const { data } = supabase.storage.from('discovery-media').getPublicUrl(safeName);
    if (!data?.publicUrl) {
      throw new Error('Could not resolve uploaded file URL.');
    }
    return data.publicUrl;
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
        const validStories = storiesRes.data.filter((s: StoryItem) => {
          if (!s.expires_at) return true;
          return new Date(s.expires_at).getTime() > now;
        });
        setStories(validStories);
      }
      if (communitiesRes.data) setCommunities(communitiesRes.data);
      if (membersRes.data) setCommunityMembers(membersRes.data);
 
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
      setDbError(err instanceof Error ? err.message : 'Failed to load Discovery data.');
    } finally {
      setLoadingData(false);
    }
  }
 
  useEffect(() => {
    if (!supabase) {
      setLoadingData(false);
      return;
    }
 
    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data.session?.user || null;
      setUserId(sessionUser?.id || null);
      setUserEmail(sessionUser?.email || null);
      loadAllData(sessionUser?.id || null);
    });
 
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user || null;
      setUserId(sessionUser?.id || null);
      setUserEmail(sessionUser?.email || null);
      loadAllData(sessionUser?.id || null);
    });
 
    return () => {
      listener.subscription.unsubscribe();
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
        const cleanHandle = authHandle
          .trim()
          .replace(/^@/, '')
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, '');
 
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (error) throw error;
 
        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            full_name: authFullName.trim() || authEmail.split('@')[0],
            handle: cleanHandle || `user_${data.user.id.slice(0, 6)}`,
            bio: '',
            profile_type: authProfileType,
          });
        }
        setShowAuthModal(false);
        setScreen('home');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (error) throw error;
        setShowAuthModal(false);
        setScreen('home');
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
    setScreen('home');
  }
 
  function handleSelectComposerFiles(filesList: FileList | null) {
    if (!filesList || filesList.length === 0) return;
    const filesArray = Array.from(filesList);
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
        const commId = postCommunityId ? Number(postCommunityId) : null;
        const resolvedType = primaryMediaUrl ? postType : 'text';
 
        const { error } = await supabase.from('posts').insert({
          user_id: userId,
          author_id: userId,
          tag: postTag.trim() || 'Community',
          title: postTitle.trim() || null,
          body: text,
          content: text,
          type: resolvedType,
          media_url: primaryMediaUrl,
          media_urls: uploadedUrls.length > 0 ? uploadedUrls : primaryMediaUrl ? [primaryMediaUrl] : null,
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
      setPostCommunityId('');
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
 
  async function handleSharePost(post: Post) {
    const shareUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/?post=${post.id}` : '';
    const shareText = post.title || post.body || 'Check out this post on DISCOVERY';
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'DISCOVERY', text: shareText, url: shareUrl });
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setShareToast('Post link copied to clipboard.');
        setTimeout(() => setShareToast(''), 2500);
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
 
  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    const handle = (activeConversationHandle || msgRecipientHandle).trim().replace(/^@/, '');
    const body = msgBody.trim();
    if (!handle || (!body && !msgAttachmentFile)) return;
 
    setSendingMsg(true);
    try {
      let mediaUrl: string | null = null;
      if (msgAttachmentFile) {
        mediaUrl = await uploadFileToSupabaseStorage(msgAttachmentFile, 'messages');
      }
 
      const payload: Record<string, unknown> = {
        sender_id: userId,
        recipient_handle: handle,
        body: body || (mediaUrl ? 'Sent an attachment' : ''),
      };
      if (mediaUrl) payload.media_url = mediaUrl;
 
      const { error } = await supabase.from('messages').insert(payload);
      if (error) throw error;
 
      setMsgBody('');
      setMsgAttachmentFile(null);
      setActiveConversationHandle(handle);
      await loadAllData(userId);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSendingMsg(false);
    }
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
        coverUrl = await uploadFileToSupabaseStorage(coverFile, 'covers');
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
      });
 
      if (error) throw error;
 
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
 
  // DISCOVERY AI: Voice Recording Helpers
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
    if ((!prompt && !aiImageFile && !recordedAudioBlob) || aiLoading) return;
 
    setAiError('');
    const currentImagePreview = aiImagePreview;
    const hasAudio = Boolean(recordedAudioBlob);
 
    setAiMessages((prev) => [
      ...prev,
      {
        role: 'user',
        text:
          prompt ||
          (hasAudio && aiImageFile
            ? 'Sent voice note + image'
            : hasAudio
            ? 'Sent voice recording'
            : 'Analyze uploaded image'),
        imagePreview: currentImagePreview || undefined,
        hasAudio,
      },
    ]);
 
    if (!promptOverride) setAiInput('');
    setAiLoading(true);
 
    try {
      const payload: Record<string, unknown> = {
        prompt:
          prompt ||
          (hasAudio
            ? 'Listen to my recorded voice message and respond helpfully.'
            : 'Describe and analyze this image.'),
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
      setRecordedAudioBlob(null);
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
          ? 'DISCOVERY AI is currently taking a breather due to free-tier usage limits. Try again in a bit.'
          : errMsg || 'DISCOVERY AI could not process that request. Please try again.';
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
        { role: 'assistant', text: 'Network error reaching DISCOVERY AI.' },
      ]);
    } finally {
      setAiLoading(false);
    }
  }
 
  function openUserProfile(targetUid: string) {
    if (!targetUid) return;
    if (targetUid === userId) {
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
 
  const joinedCommunityIds = useMemo(() => {
    if (!userId) return new Set<number>();
    return new Set(
      communityMembers.filter((m) => m.user_id === userId).map((m) => m.community_id)
    );
  }, [communityMembers, userId]);
 
  // Visibility-aware visible posts
  const visiblePosts = useMemo(() => {
    return posts.filter((p) => {
      const authorUid = p.author_id || p.user_id || '';
      if (authorUid === userId) return true;
      if (p.visibility === 'private') return false;
      if (p.visibility === 'followers') return followingIds.has(authorUid);
      return true;
    });
  }, [posts, userId, followingIds]);
 
  const filteredPosts = useMemo(() => {
    let list = [...visiblePosts];
 
    if (homeTab === 'Following') {
      list = list.filter((p) => {
        const author = p.author_id || p.user_id || '';
        return followingIds.has(author);
      });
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
    visiblePosts,
    homeTab,
    followingIds,
    selectedCommunityId,
    debouncedSearchQuery,
    profileMap,
    communityMap,
  ]);
 
  // Universal Search Results across Profiles, Businesses, Posts, Videos, Photos, Topics, Communities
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
      posts: matchedPosts,
      videos: matchedVideos,
      photos: matchedPhotos,
      communities: matchedCommunities,
      topics: allTopics,
    };
  }, [debouncedSearchQuery, profiles, visiblePosts, communities]);
 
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
 
    if (currentUserProfile?.handle) {
      messages.forEach((m) => {
        if (
          m.recipient_handle.toLowerCase() === currentUserProfile.handle?.toLowerCase() &&
          m.sender_id !== userId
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
  }, [userId, posts, likes, comments, follows, messages, profileMap, currentUserProfile]);
 
  // Conversation list grouped by handle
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
 
    return Object.values(map).sort(
      (a, b) =>
        new Date(b.lastMsg.created_at).getTime() - new Date(a.lastMsg.created_at).getTime()
    );
  }, [messages, userId, currentUserProfile, profileMap]);
 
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
    () => posts.filter((p) => (p.author_id || p.user_id) === userId),
    [posts, userId]
  );
 
  const myFollowersCount = useMemo(
    () => (userId ? follows.filter((f) => f.following_id === userId).length : 0),
    [follows, userId]
  );
 
  const myFollowingCount = useMemo(
    () => (userId ? follows.filter((f) => f.follower_id === userId).length : 0),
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
        m.sender_id !== userId
    ).length;
  }, [messages, currentUserProfile, userId]);
 
  function renderPostCard(post: Post) {
    const authorUid = post.author_id || post.user_id || '';
    const author = profileMap[authorUid];
    const postCommunity = post.community_id ? communityMap[post.community_id] : null;
    const postLikesList = likes.filter((l) => l.post_id === post.id);
    const isLiked = Boolean(userId && postLikesList.some((l) => l.user_id === userId));
    const postCommentsList = comments.filter((c) => c.post_id === post.id);
    const isSaved = Boolean(
      userId && savedPosts.some((s) => s.post_id === post.id && s.user_id === userId)
    );
    const bodyText = post.body || post.content || '';
    const subtitleContext = postCommunity?.name || post.tag || 'Discovery';
    const galleryImages =
      post.media_urls && post.media_urls.length > 0
        ? post.media_urls
        : post.media_url
        ? [post.media_url]
        : [];
 
    return (
      <article
        key={post.id}
        className="bg-white/75 backdrop-blur-xl border border-[#071D49]/10 rounded-3xl p-4 shadow-[0_8px_28px_rgba(7,29,73,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-3.5 relative"
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => openUserProfile(authorUid)}
            className="flex items-center gap-3 text-left"
          >
            {author?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={author.avatar_url}
                alt={author.full_name || 'Member'}
                className="h-12 w-12 rounded-full object-cover flex-shrink-0 border border-[#ED5B91]/40"
              />
            ) : (
              <div className="h-12 w-12 rounded-full bg-[#071D49] text-white text-sm font-extrabold flex items-center justify-center flex-shrink-0 border border-[#ED5B91]/40">
                {getInitials(author?.full_name, author?.handle)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[15px] font-extrabold text-[#071D49] hover:underline">
                  {author?.full_name || 'Discovery Member'}
                </span>
                {author?.profile_type && author.profile_type !== 'Personal' && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FCECF3] text-[#ED5B91] text-[10px] font-bold">
                    {author.profile_type}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#071D49]/60 flex items-center gap-1.5">
                <span>{formatTimeAgo(post.created_at)}</span>
                <span>·</span>
                {postCommunity ? (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      openCommunityDetail(postCommunity.id);
                    }}
                    className="font-semibold text-[#ED5B91] hover:underline cursor-pointer"
                  >
                    {postCommunity.name}
                  </span>
                ) : (
                  <span>{subtitleContext}</span>
                )}
                {post.visibility === 'followers' && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-[#071D49]/50">
                    · <Users size={10} /> Followers
                  </span>
                )}
                {post.visibility === 'private' && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-[#071D49]/50">
                    · <Lock size={10} /> Only Me
                  </span>
                )}
              </p>
            </div>
          </button>
 
          <div className="flex items-center gap-1.5 relative">
            {authorUid && authorUid !== userId && (
              <button
                type="button"
                onClick={() => handleToggleFollow(authorUid)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  followingIds.has(authorUid)
                    ? 'bg-[#FCECF3] text-[#ED5B91]'
                    : 'bg-[#071D49] text-white'
                }`}
              >
                {followingIds.has(authorUid) ? 'Following' : 'Follow'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpenMenuPostId(openMenuPostId === post.id ? null : post.id)}
              aria-label="More options"
              className="h-8 w-8 rounded-full hover:bg-white flex items-center justify-center text-[#071D49] font-extrabold tracking-widest"
            >
              •••
            </button>
 
            {openMenuPostId === post.id && (
              <div className="absolute right-0 top-9 w-44 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#071D49]/12 shadow-lg py-1.5 z-20 text-xs font-semibold text-[#071D49]">
                <button
                  type="button"
                  onClick={() => handleToggleSave(post.id)}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50"
                >
                  {isSaved ? 'Remove Saved' : 'Save Post'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleSharePost(post);
                    setOpenMenuPostId(null);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50"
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
                    className="w-full text-left px-3.5 py-2 hover:bg-slate-50"
                  >
                    {followingIds.has(authorUid) ? 'Unfollow' : 'Follow'}
                  </button>
                )}
                {authorUid === userId && (
                  <button
                    type="button"
                    onClick={() => handleDeletePost(post.id)}
                    className="w-full text-left px-3.5 py-2 text-[#ED5B91] hover:bg-slate-50"
                  >
                    Delete Post
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
 
        {post.title && <h3 className="text-base font-bold text-[#071D49]">{post.title}</h3>}
        {bodyText && (
          <p className="text-[15px] text-[#071D49] whitespace-pre-line leading-snug">{bodyText}</p>
        )}
 
        {galleryImages.length > 0 && (
          <div
            className={`rounded-2xl overflow-hidden bg-white/60 border border-[#071D49]/10 ${
              galleryImages.length > 1 ? 'grid grid-cols-2 gap-1' : ''
            }`}
          >
            {post.type === 'video' ? (
              <video
                src={galleryImages[0]}
                controls
                playsInline
                className="w-full max-h-[420px] object-cover"
              />
            ) : (
              galleryImages.map((imgUrl, idx) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${post.id}-media-${idx}`}
                  src={imgUrl}
                  alt={post.title || 'Discovery post'}
                  className="w-full max-h-[420px] object-cover"
                />
              ))
            )}
          </div>
        )}
 
        <div className="pt-2 border-t border-[#071D49]/8 flex items-center justify-between text-xs font-bold text-[#071D49]/75">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleToggleLike(post.id)}
              className={`flex items-center gap-1.5 ${
                isLiked ? 'text-[#ED5B91]' : 'hover:text-[#071D49]'
              }`}
            >
              <Heart size={16} className={isLiked ? 'fill-[#ED5B91] text-[#ED5B91]' : ''} />
              <span>{postLikesList.length}</span>
            </button>
 
            <button
              type="button"
              onClick={() =>
                setOpenCommentsPostId(openCommentsPostId === post.id ? null : post.id)
              }
              className="flex items-center gap-1.5 hover:text-[#071D49]"
            >
              <MessageCircle size={16} />
              <span>{postCommentsList.length}</span>
            </button>
 
            <button
              type="button"
              onClick={() => handleSharePost(post)}
              className="flex items-center gap-1.5 hover:text-[#071D49]"
            >
              <Share2 size={15} />
              <span>Share</span>
            </button>
          </div>
 
          <button
            type="button"
            onClick={() => handleToggleSave(post.id)}
            className={`flex items-center gap-1 ${
              isSaved ? 'text-[#ED5B91]' : 'hover:text-[#071D49]'
            }`}
          >
            <Bookmark size={15} className={isSaved ? 'fill-[#ED5B91]' : ''} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
 
        {openCommentsPostId === post.id && (
          <div className="pt-3 border-t border-[#071D49]/8 space-y-2.5">
            {postCommentsList.length === 0 ? (
              <p className="text-xs text-[#071D49]/55">No comments yet.</p>
            ) : (
              <div className="space-y-2">
                {postCommentsList.map((c) => {
                  const cAuthor = profileMap[c.author_id];
                  return (
                    <div
                      key={c.id}
                      className={`rounded-2xl bg-white/85 border border-[#071D49]/8 px-3.5 py-2 text-xs ${
                        c.parent_id ? 'ml-5 border-l-2 border-l-[#ED5B91]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <button
                            type="button"
                            onClick={() => openUserProfile(c.author_id)}
                            className="font-extrabold text-[#071D49] mr-1.5 hover:underline"
                          >
                            {cAuthor?.full_name || cAuthor?.handle || 'Member'}:
                          </button>
                          <span className="text-[#071D49]/85">{c.body}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingToCommentId(c.id);
                            setCommentText(`@${cAuthor?.handle || 'member'} `);
                          }}
                          className="text-[11px] font-bold text-[#ED5B91] shrink-0"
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
              <div className="flex items-center justify-between text-[11px] text-[#ED5B91] px-1">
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
                className="flex-1 rounded-full bg-white/90 border border-[#071D49]/12 px-3.5 py-2 text-xs text-[#071D49] focus:outline-none focus:border-[#ED5B91]"
              />
              <button
                type="button"
                onClick={() => handleAddComment(post.id, replyingToCommentId)}
                className="px-3.5 py-2 rounded-full bg-[#071D49] text-white text-xs font-bold"
              >
                Send
              </button>
            </div>
          </div>
        )}
      </article>
    );
  }
 
  return (
    <div className="min-h-screen bg-[#000000] text-white pb-24 md:pb-10">
      {shareToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-white text-black px-4 py-2 text-xs font-bold shadow-lg">
          {shareToast}
        </div>
      )}
 
      {/* DARK NEON TOP HEADER */}
      <header className="sticky top-0 z-30 bg-[#000000]/85 backdrop-blur-xl border-b border-white/10 shadow-[0_4px_24px_rgba(255,255,255,0.06)]">
        <div className="max-w-4xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setScreen('home');
              setSelectedCommunityId(null);
            }}
            className="text-left focus:outline-none"
          >
            <DiscoveryBrandMark />
          </button>
 
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSearchBar((prev) => !prev)}
              aria-label="Search"
              className="flex h-9 w-9 rounded-full bg-[#111111] backdrop-blur-md border border-white/15 items-center justify-center text-sm text-white hover:border-[#FF1493]/60"
            >
              <Search size={16} />
            </button>
 
            <button
              type="button"
              onClick={() => setScreen('notifications')}
              aria-label="Notifications"
              className={`relative flex h-9 w-9 rounded-full backdrop-blur-md border items-center justify-center text-white transition ${
                screen === 'notifications'
                  ? 'bg-white text-black border-white'
                  : 'bg-[#111111] border-white/15 hover:border-[#FF1493]/60'
              }`}
            >
              <Bell size={16} />
              {derivedNotifications.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF1493] px-1 text-[9px] font-extrabold text-white">
                  {derivedNotifications.length > 99 ? '99+' : derivedNotifications.length}
                </span>
              )}
            </button>
 
            <button
              type="button"
              onClick={() => setScreen('ai')}
              className={`h-10 px-3.5 rounded-full text-xs font-bold flex flex-col items-center justify-center leading-none transition ${
                screen === 'ai'
                  ? 'bg-gradient-to-r from-[#FF1493] to-[#8B2CFF] text-white shadow-[0_4px_16px_rgba(255,20,147,0.45)]'
                  : 'bg-[#111111] backdrop-blur-md border border-white/15 text-white hover:border-[#FF1493]/60'
              }`}
            >
              <span>✨</span>
              <span className="mt-0.5 text-[10px]">AI</span>
            </button>
 
            <button
              type="button"
              onClick={() => setScreen('studio')}
              className={`hidden sm:inline-flex px-4 py-2 rounded-full text-xs font-bold transition ${
                screen === 'studio'
                  ? 'bg-gradient-to-r from-[#FF1493] to-[#8B2CFF] text-white shadow-[0_4px_16px_rgba(255,20,147,0.45)]'
                  : 'bg-[#111111] backdrop-blur-md border border-white/15 text-white hover:border-[#8B2CFF]/60'
              }`}
            >
              Studio
            </button>
 
            {userId ? (
              <button
                type="button"
                onClick={() => setScreen('profile')}
                className="h-10 w-10 rounded-full bg-gradient-to-r from-[#FF1493] to-[#8B2CFF] text-white text-xs font-extrabold flex items-center justify-center shadow-[0_0_16px_rgba(255,20,147,0.4)] overflow-hidden"
                title={currentUserProfile?.full_name || 'Your Profile'}
              >
                {currentUserProfile?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentUserProfile.avatar_url}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(currentUserProfile?.full_name, currentUserProfile?.handle)
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setShowAuthModal(true);
                }}
                className="h-10 px-3.5 rounded-full bg-gradient-to-r from-[#FF1493] to-[#8B2CFF] text-white text-[11px] font-bold flex items-center justify-center shadow-[0_0_16px_rgba(255,20,147,0.4)]"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
 
        {/* Universal Search Bar */}
        {(showSearchBar || screen === 'discover') && (
          <div className="max-w-4xl mx-auto px-4 pb-3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (screen !== 'discover' && e.target.value.trim().length > 0) {
                    setScreen('discover');
                  }
                }}
                placeholder="Search anything on DISCOVERY or the web..."
                className="w-full rounded-full bg-[#111111] backdrop-blur-md border border-white/15 pl-9 pr-8 py-2 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#FF1493]"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50">
                <Search size={18} strokeWidth={2} />
              </span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        )}
      </header>
 
      {/* MAIN CONTAINER */}
      <div className="max-w-4xl mx-auto px-4 pt-4 grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Desktop Navigation Rail */}
        <aside className="hidden md:flex md:col-span-3 flex-col gap-1.5 sticky top-20 self-start">
          {(
            [
              { id: 'home', label: 'Home', icon: '🏠' },
              { id: 'discover', label: 'Discover', icon: '🧭' },
              { id: 'ai', label: 'DISCOVERY AI', icon: '🤖' },
              { id: 'inbox', label: 'Inbox', icon: '💬' },
              { id: 'notifications', label: 'Notifications', icon: '🔔' },
              { id: 'studio', label: 'Creator Studio', icon: '📊' },
              { id: 'editor', label: 'Video Editor', icon: '🎬' },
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
                  ? 'bg-gradient-to-r from-[#FF1493] to-[#8B2CFF] text-white shadow-[0_4px_16px_rgba(255,20,147,0.35)]'
                  : 'bg-[#111111] hover:bg-white/10 backdrop-blur-md text-white/80 border border-white/10'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </aside>
 
        {/* PRIMARY SCREEN AREA */}
        <main
          className="md:col-span-9 space-y-5"
          onTouchStart={handleFeedTouchStart}
          onTouchEnd={handleFeedTouchEnd}
        >
          {/* SCREEN 1: HOME */}
          {screen === 'home' && (
            <>
              {/* DISCOVERY FEED TABS */}
              <div className="sticky top-[64px] md:top-0 z-20 bg-black/95 backdrop-blur-xl border-b border-white/15">
                <div
                  data-feed-tab-strip="true"
                  className="flex items-center justify-center gap-5 sm:gap-8 overflow-x-auto scrollbar-hide px-3"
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
                        className={`relative shrink-0 py-4 text-sm font-bold transition-colors ${
                          active ? 'text-white' : 'text-white/50 hover:text-white/80'
                        }`}
                      >
                        {tab}
                        {active && (
                          <span className="absolute bottom-0 left-0 w-full h-[3px] rounded-full bg-white" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
 
              {/* Stories Row */}
              <section className="pb-3 border-b border-white/10">
                <div className="flex items-start gap-4 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => {
                      if (!userId) {
                        setShowAuthModal(true);
                        return;
                      }
                      setComposerMode('story');
                      setShowComposer(true);
                    }}
                    className="flex flex-col items-center gap-1.5 flex-shrink-0"
                  >
                    <div className="h-16 w-16 rounded-full border-2 border-dashed border-[#ED5B91] bg-white/10 backdrop-blur-md flex items-center justify-center text-[#ED5B91] text-2xl font-bold">
                      +
                    </div>
                    <span className="text-xs font-semibold text-white/85">Create</span>
                  </button>
 
                  {stories.length === 0 ? (
                    <div className="self-center text-xs text-white/55 py-2">
                      No active stories yet. Tap Create to share a photo or video story.
                    </div>
                  ) : (
                    stories.map((story) => {
                      const author = profileMap[story.author_id];
                      return (
                        <button
                          key={story.id}
                          type="button"
                          onClick={() => setActiveStory(story)}
                          className="flex flex-col items-center gap-1.5 flex-shrink-0 max-w-[74px]"
                        >
                          <div className="h-16 w-16 rounded-full p-[2.5px] bg-gradient-to-tr from-[#ED5B91] to-[#F9A8D4]">
                            <div className="h-full w-full rounded-full bg-[#111111] flex items-center justify-center overflow-hidden text-sm font-extrabold text-white">
                              {story.media_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={story.media_url}
                                  alt={story.caption || 'Story'}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                getInitials(author?.full_name, author?.handle)
                              )}
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-white/85 truncate w-full text-center">
                            {author?.full_name || author?.handle || 'Member'}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </section>
 
              {/* Communities Drawer when Communities Tab is Selected */}
              {homeTab === 'Communities' && (
                <section className="bg-white/75 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-4 space-y-3 shadow-[0_8px_24px_rgba(7,29,73,0.05)]">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-extrabold text-[#071D49]">Communities</h2>
                      <p className="text-xs text-[#071D49]/60">
                        Join communities, view discussions, or start a new one.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!userId) setShowAuthModal(true);
                        else setShowCommunityModal(true);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#ED5B91] text-white text-xs font-bold"
                    >
                      + New Community
                    </button>
                  </div>
 
                  {communities.length === 0 ? (
                    <p className="text-xs text-[#071D49]/60 py-1">
                      No communities yet. Create the first community on DISCOVERY.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {communities.map((comm) => {
                        const isJoined = joinedCommunityIds.has(comm.id);
                        const count = communityMembers.filter(
                          (m) => m.community_id === comm.id
                        ).length;
                        const isSelected = selectedCommunityId === comm.id;
 
                        return (
                          <div
                            key={comm.id}
                            className={`rounded-2xl p-3.5 bg-white/85 border transition ${
                              isSelected ? 'border-[#ED5B91]' : 'border-[#071D49]/10'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => openCommunityDetail(comm.id)}
                                className="text-left"
                              >
                                <p className="text-sm font-bold text-[#071D49] hover:underline">
                                  {comm.name}
                                </p>
                                <p className="text-[11px] text-[#071D49]/60">
                                  {comm.category} · {count} {count === 1 ? 'member' : 'members'}
                                </p>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleJoinCommunity(comm.id)}
                                className={`px-3 py-1 rounded-full text-xs font-bold ${
                                  isJoined
                                    ? 'bg-[#FCECF3] text-[#ED5B91]'
                                    : 'bg-[#071D49] text-white'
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
                <div className="rounded-2xl border border-[#ED5B91] bg-white/85 backdrop-blur-md p-4 text-xs text-[#071D49]">
                  <strong>Database Notice:</strong> {dbError}
                </div>
              )}
 
              {/* Feed Cards */}
              {loadingData ? (
                <div className="bg-white/75 backdrop-blur-xl border border-[#071D49]/10 rounded-3xl p-8 text-center text-sm text-[#071D49]/65">
                  Loading posts...
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="bg-white/75 backdrop-blur-xl border border-[#071D49]/10 rounded-3xl p-8 text-center space-y-2">
                  <p className="text-base font-extrabold text-[#071D49]">No posts yet.</p>
                  <p className="text-xs text-[#071D49]/60 max-w-sm mx-auto">
                    {homeTab === 'Following'
                      ? 'No posts from people you follow yet.'
                      : homeTab === 'Communities'
                      ? 'No community posts yet.'
                      : 'Sign in and tap + to publish the first real post.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-5">{filteredPosts.map((post) => renderPostCard(post))}</div>
              )}
            </>
          )}
 
          {/* SCREEN 2: UNIVERSAL DISCOVER & SEARCH */}
          {screen === 'discover' && (
            <div className="space-y-5">
              {/* Search Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {(
                  [
                    'Top',
                    'People and Creators',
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
                        ? 'bg-white text-black'
                        : 'bg-[#111111] text-white/75 border border-white/15 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
 
              {/* DISCOVERY AI Banner */}
              {!searchQuery && searchCategory === 'Top' && (
                <div className="rounded-3xl bg-white/75 backdrop-blur-xl border border-[#071D49]/12 p-5 flex items-center justify-between gap-4 shadow-[0_8px_24px_rgba(7,29,73,0.05)]">
                  <div className="space-y-1.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FCECF3] text-[#ED5B91] text-[10px] font-extrabold uppercase">
                      DISCOVERY AI
                    </span>
                    <h2 className="text-lg font-extrabold text-[#071D49]">Ask, Create, Explore</h2>
                    <p className="text-xs text-[#071D49]/65 max-w-md">
                      Interact with DISCOVERY AI using text, uploaded photos, camera, or voice recordings.
                    </p>
                    <button
                      type="button"
                      onClick={() => setScreen('ai')}
                      className="mt-1 px-4 py-2 rounded-full bg-[#ED5B91] text-white text-xs font-bold"
                    >
                      Open DISCOVERY AI
                    </button>
                  </div>
                  <DiscoveryAIRobot size="lg" />
                </div>
              )}
 
              {/* People & Creators Results */}
              {(searchCategory === 'Top' || searchCategory === 'People and Creators') && (
                <section className="space-y-3">
                  <h3 className="text-sm font-extrabold text-white">
                    People and Creators ({universalSearchResults.profiles.length})
                  </h3>
                  {universalSearchResults.profiles.length === 0 ? (
                    <p className="text-xs text-white/55">No matching people or creators found.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {universalSearchResults.profiles.slice(0, 6).map((person) => {
                        const isFollowing = followingIds.has(person.id);
                        return (
                          <div
                            key={person.id}
                            className="rounded-2xl bg-white/85 backdrop-blur-md border border-[#071D49]/10 p-3.5 flex items-center justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => openUserProfile(person.id)}
                              className="flex items-center gap-2.5 text-left min-w-0"
                            >
                              <div className="h-10 w-10 rounded-full bg-[#071D49] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                                {getInitials(person.full_name, person.handle)}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-[#071D49] truncate">
                                  {person.full_name || 'Member'}
                                </p>
                                <p className="text-[11px] text-[#071D49]/60 truncate">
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
                                    ? 'bg-[#FCECF3] text-[#ED5B91]'
                                    : 'bg-[#071D49] text-white'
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
 
              {/* Businesses Results */}
              {(searchCategory === 'Top' || searchCategory === 'Businesses') &&
                universalSearchResults.businesses.length > 0 && (
                  <section className="space-y-3">
                    <h3 className="text-sm font-extrabold text-white">
                      Businesses ({universalSearchResults.businesses.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {universalSearchResults.businesses.map((biz) => (
                        <button
                          key={biz.id}
                          type="button"
                          onClick={() => openUserProfile(biz.id)}
                          className="rounded-2xl bg-white/85 p-3.5 text-left flex items-center gap-3"
                        >
                          <Building2 size={20} className="text-[#ED5B91] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#071D49] truncate">
                              {biz.full_name || biz.handle}
                            </p>
                            <p className="text-xs text-[#071D49]/65 truncate">
                              {biz.bio || 'Business profile on DISCOVERY'}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}
 
              {/* TikTok-Style Live Discovery Results */}
              {debouncedSearchQuery.length >= 2 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                      <Sparkles size={15} className="text-[#FF1493]" />
                      Live Discovery Results for &ldquo;{debouncedSearchQuery}&rdquo;
                    </h3>
                    {liveSearchLoading && (
                      <span className="text-xs text-white/60 flex items-center gap-1">
                        <Loader2 size={13} className="animate-spin" /> Searching...
                      </span>
                    )}
                  </div>
 
                  {liveSearchData?.summary && (
                    <div className="rounded-2xl bg-gradient-to-br from-[#1A1325] to-[#111111] border border-[#FF1493]/30 p-4 text-xs text-white/90 leading-relaxed space-y-2.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#FF1493]">
                        <Sparkles size={13} /> DISCOVERY AI Overview
                      </div>
                      <p>{liveSearchData.summary}</p>
                      {liveSearchData.relatedSearches.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {liveSearchData.relatedSearches.map((chip) => (
                            <button
                              key={chip}
                              type="button"
                              onClick={() => setSearchQuery(chip)}
                              className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#FF1493]/25 text-[11px] text-white font-medium transition"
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
                      {liveSearchData.items.map((item, idx) => (
                        <a
                          key={`${item.title}-${idx}`}
                          href={item.url || '#'}
                          target={item.url ? '_blank' : undefined}
                          rel="noopener noreferrer"
                          className="block rounded-2xl bg-white/90 hover:bg-white p-3.5 text-left transition space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-full bg-[#FCECF3] text-[#ED5B91] text-[10px] font-bold">
                              {item.category || 'Web'}
                            </span>
                            {item.source && (
                              <span className="text-[10px] text-[#071D49]/55 truncate">
                                {item.source}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-[#071D49] line-clamp-2">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#071D49]/70 line-clamp-2">
                            {item.snippet}
                          </p>
                        </a>
                      ))}
                    </div>
                  )}
                </section>
              )}
 
              {/* Topics & Opportunities */}
              {(searchCategory === 'Top' || searchCategory === 'Topics') && (
                <section className="space-y-3">
                  <h3 className="text-sm font-extrabold text-white">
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
                        className="text-left p-3.5 rounded-2xl bg-white/85 backdrop-blur-md border border-[#071D49]/10 hover:border-[#ED5B91] transition"
                      >
                        <p className="text-sm font-bold text-[#071D49]">#{topic}</p>
                        <p className="text-[11px] text-[#071D49]/60">Explore posts</p>
                      </button>
                    ))}
                  </div>
                </section>
              )}
 
              {/* Communities Results */}
              {(searchCategory === 'Top' || searchCategory === 'Communities') && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-white">
                      Communities ({universalSearchResults.communities.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        if (!userId) setShowAuthModal(true);
                        else setShowCommunityModal(true);
                      }}
                      className="text-xs font-bold text-[#ED5B91]"
                    >
                      + Create Community
                    </button>
                  </div>
 
                  {universalSearchResults.communities.length === 0 ? (
                    <div className="rounded-2xl bg-white/80 p-4 text-xs text-[#071D49]/60">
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
                            className="rounded-2xl bg-white/85 backdrop-blur-md border border-[#071D49]/10 p-4 flex items-center justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => openCommunityDetail(comm.id)}
                              className="text-left"
                            >
                              <p className="text-sm font-bold text-[#071D49] hover:underline">
                                {comm.name}
                              </p>
                              <p className="text-xs text-[#071D49]/60">
                                {comm.category} · {count} {count === 1 ? 'member' : 'members'}
                              </p>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleJoinCommunity(comm.id)}
                              className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                                isJoined
                                  ? 'bg-[#FCECF3] text-[#ED5B91]'
                                  : 'bg-[#071D49] text-white'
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
 
              {/* Videos & Photos Results */}
              {(searchCategory === 'Videos' || searchCategory === 'Photos') && (
                <section className="space-y-3">
                  <h3 className="text-sm font-extrabold text-white">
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
 
              {/* Posts Results */}
              {(searchCategory === 'Top' || searchCategory === 'Posts') && (
                <section className="space-y-3">
                  <h3 className="text-sm font-extrabold text-white">
                    Posts ({universalSearchResults.posts.length})
                  </h3>
                  {universalSearchResults.posts.length === 0 ? (
                    <p className="text-xs text-white/55">No matching posts found.</p>
                  ) : (
                    <div className="space-y-4">
                      {universalSearchResults.posts.map((post) => renderPostCard(post))}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
 
          {/* SCREEN 3: DISCOVERY AI (Text + Images/Camera + Voice Recording) */}
          {screen === 'ai' && (
            <div className="bg-white/85 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-[#071D49]/10 pb-4">
                <div className="flex items-center gap-3.5">
                  <DiscoveryAIRobot size="md" />
                  <div>
                    <h2 className="text-base font-extrabold text-[#071D49]">DISCOVERY AI</h2>
                    <p className="text-xs text-[#071D49]/65">
                      Ask with text, upload or capture images, or send a recorded voice note.
                    </p>
                  </div>
                </div>
                {aiMessages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAiMessages([])}
                    className="text-xs font-bold text-[#071D49]/60 hover:text-[#071D49]"
                  >
                    Clear
                  </button>
                )}
              </div>
 
              {aiError && (
                <div className="rounded-2xl bg-[#FCECF3] text-[#ED5B91] px-3.5 py-2 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span>{aiError}</span>
                </div>
              )}
 
              {aiMessages.length === 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    'Give me post ideas for my DISCOVERY account',
                    'Draft a short video script about a new topic',
                    'Help me write a community welcome post',
                    'Explain a topic simply for creators',
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleAskAI(prompt)}
                      className="text-left p-3 rounded-2xl bg-white border border-[#071D49]/10 text-xs font-semibold text-[#071D49] hover:border-[#ED5B91]"
                    >
                      ✨ {prompt}
                    </button>
                  ))}
                </div>
              )}
 
              <div className="space-y-3 max-h-[380px] overflow-y-auto">
                {aiMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line space-y-2 ${
                        msg.role === 'user'
                          ? 'bg-[#071D49] text-white'
                          : 'bg-white border border-[#071D49]/10 text-[#071D49]'
                      }`}
                    >
                      {msg.imagePreview && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={msg.imagePreview}
                          alt="Uploaded to DISCOVERY AI"
                          className="max-h-44 rounded-xl object-cover"
                        />
                      )}
                      {msg.hasAudio && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
                          <Mic size={11} /> Voice recording attached
                        </span>
                      )}
                      <p>{msg.text}</p>
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div className="flex items-center gap-2 text-xs text-[#071D49]/70">
                    <Loader2 size={14} className="animate-spin text-[#ED5B91]" />
                    <span>DISCOVERY AI is processing your request...</span>
                  </div>
                )}
              </div>
 
              {/* Pending Image or Audio Attachment Bar */}
              {(aiImagePreview || recordedAudioBlob || isRecordingAudio) && (
                <div className="rounded-2xl bg-slate-100 p-2.5 flex items-center justify-between gap-2 text-xs text-[#071D49]">
                  <div className="flex items-center gap-2">
                    {aiImagePreview && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={aiImagePreview}
                        alt="Preview"
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                    )}
                    {isRecordingAudio && (
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#ED5B91]">
                        <span className="h-2 w-2 rounded-full bg-[#ED5B91] animate-ping" />
                        Recording voice... {recordingSeconds}s
                      </span>
                    )}
                    {recordedAudioBlob && !isRecordingAudio && (
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#071D49]">
                        <Mic size={14} className="text-[#ED5B91]" />
                        Voice note ready ({recordingSeconds}s)
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (isRecordingAudio) stopAudioRecording();
                      setAiImageFile(null);
                      setAiImagePreview('');
                      setRecordedAudioBlob(null);
                    }}
                    className="text-xs font-bold text-[#ED5B91]"
                  >
                    Remove
                  </button>
                </div>
              )}
 
              {/* Hidden File Inputs for AI Photo & Camera */}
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
                }}
              />
              <input
                ref={aiCameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAiImageFile(file);
                    setAiImagePreview(URL.createObjectURL(file));
                  }
                }}
              />
 
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskAI();
                }}
                className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#071D49]/10"
              >
                <button
                  type="button"
                  onClick={() => aiImageInputRef.current?.click()}
                  title="Upload image"
                  className="h-10 w-10 rounded-full bg-slate-100 text-[#071D49] flex items-center justify-center hover:bg-slate-200"
                >
                  <ImageIcon size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => aiCameraInputRef.current?.click()}
                  title="Capture photo"
                  className="h-10 w-10 rounded-full bg-slate-100 text-[#071D49] flex items-center justify-center hover:bg-slate-200"
                >
                  <Camera size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => (isRecordingAudio ? stopAudioRecording() : startAudioRecording())}
                  title={isRecordingAudio ? 'Stop recording' : 'Record voice'}
                  className={`h-10 w-10 rounded-full flex items-center justify-center transition ${
                    isRecordingAudio
                      ? 'bg-[#ED5B91] text-white'
                      : 'bg-slate-100 text-[#071D49] hover:bg-slate-200'
                  }`}
                >
                  {isRecordingAudio ? <Square size={15} /> : <Mic size={17} />}
                </button>
 
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Ask DISCOVERY AI..."
                  className="flex-1 min-w-[140px] rounded-full bg-white border border-[#071D49]/12 px-4 py-2.5 text-sm text-[#071D49] focus:outline-none focus:border-[#ED5B91]"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="px-5 py-2.5 rounded-full bg-[#ED5B91] text-white text-xs font-bold disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </div>
          )}
 
          {/* SCREEN 4: CREATOR STUDIO */}
          {screen === 'studio' && (
            <div className="bg-white/85 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-[#071D49]">Creator Studio</h2>
                  <p className="text-xs text-[#071D49]/60">
                    Real engagement metrics and content management from your DISCOVERY records.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!userId) setShowAuthModal(true);
                      else {
                        setComposerMode('post');
                        setShowComposer(true);
                      }
                    }}
                    className="px-3.5 py-2 rounded-full bg-[#ED5B91] text-white text-xs font-bold"
                  >
                    + New Post
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('editor')}
                    className="px-3.5 py-2 rounded-full bg-[#071D49] text-white text-xs font-bold"
                  >
                    Video Editor
                  </button>
                </div>
              </div>
 
              {!userId ? (
                <div className="rounded-2xl bg-white p-4 text-xs text-[#071D49] flex items-center justify-between">
                  <span>Sign in to view your Creator Studio analytics and posts.</span>
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className="px-3.5 py-1.5 rounded-full bg-[#071D49] text-white font-bold"
                  >
                    Sign In
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-2xl bg-white p-3.5 border border-[#071D49]/8">
                      <p className="text-[11px] text-[#071D49]/60 font-semibold">Published Posts</p>
                      <p className="mt-1 text-xl font-extrabold text-[#071D49]">{myPosts.length}</p>
                    </div>
                    <div className="rounded-2xl bg-white p-3.5 border border-[#071D49]/8">
                      <p className="text-[11px] text-[#071D49]/60 font-semibold">Followers</p>
                      <p className="mt-1 text-xl font-extrabold text-[#071D49]">
                        {myFollowersCount}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-3.5 border border-[#071D49]/8">
                      <p className="text-[11px] text-[#071D49]/60 font-semibold">Likes Received</p>
                      <p className="mt-1 text-xl font-extrabold text-[#ED5B91]">
                        {myTotalLikesReceived}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-3.5 border border-[#071D49]/8">
                      <p className="text-[11px] text-[#071D49]/60 font-semibold">Comments</p>
                      <p className="mt-1 text-xl font-extrabold text-[#071D49]">
                        {myTotalCommentsReceived}
                      </p>
                    </div>
                  </div>
 
                  {/* Content Management List */}
                  <div className="space-y-2.5">
                    <h3 className="text-sm font-extrabold text-[#071D49]">Your Content</h3>
                    {myPosts.length === 0 ? (
                      <p className="text-xs text-[#071D49]/60">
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
                              className="rounded-2xl bg-white border border-[#071D49]/10 p-3 flex items-center justify-between gap-3 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-[#071D49] truncate">
                                  {p.title || p.body || 'Media Post'}
                                </p>
                                <p className="text-[11px] text-[#071D49]/60">
                                  {formatTimeAgo(p.created_at)} · {pLikes} likes · {pComments} comments
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeletePost(p.id)}
                                className="p-2 rounded-full text-[#ED5B91] hover:bg-[#FCECF3]"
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
                  className="p-3 rounded-2xl bg-white border border-[#071D49]/10 text-xs font-bold text-[#071D49]"
                >
                  💎 Monetisation
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('wallet')}
                  className="p-3 rounded-2xl bg-white border border-[#071D49]/10 text-xs font-bold text-[#071D49]"
                >
                  👛 Creator Wallet
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('settings')}
                  className="p-3 rounded-2xl bg-white border border-[#071D49]/10 text-xs font-bold text-[#071D49]"
                >
                  ⚙️ Settings
                </button>
              </div>
            </div>
          )}
 
          {/* SCREEN 5: VIDEO EDITOR */}
          {screen === 'editor' && (
            <div className="bg-white/85 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <h2 className="text-lg font-extrabold text-[#071D49]">Video Editor</h2>
              <p className="text-xs text-[#071D49]/65">
                Select or record a video clip to preview it and publish directly to your DISCOVERY feed. Multi-track timeline effects are not active yet.
              </p>
 
              <input
                ref={editorInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setEditorVideoFile(file);
                    setEditorVideoPreview(URL.createObjectURL(file));
                  }
                }}
              />
 
              {editorVideoPreview ? (
                <div className="space-y-3">
                  <video
                    src={editorVideoPreview}
                    controls
                    playsInline
                    className="w-full max-h-[360px] rounded-2xl bg-black object-contain"
                  />
                  <input
                    type="text"
                    value={editorCaption}
                    onChange={(e) => setEditorCaption(e.target.value)}
                    placeholder="Write a caption for this video..."
                    className="w-full rounded-2xl border border-[#071D49]/15 bg-white px-3.5 py-2 text-xs text-[#071D49]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!userId) {
                          setShowAuthModal(true);
                          return;
                        }
                        if (editorVideoFile) {
                          setSelectedFiles([editorVideoFile]);
                          setPreviewUrls([editorVideoPreview]);
                        }
                        setPostBody(editorCaption);
                        setPostType('video');
                        setComposerMode('post');
                        setShowComposer(true);
                      }}
                      className="px-4 py-2 rounded-full bg-[#ED5B91] text-white text-xs font-bold"
                    >
                      Continue to Publish
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditorVideoFile(null);
                        setEditorVideoPreview('');
                      }}
                      className="px-4 py-2 rounded-full bg-slate-200 text-[#071D49] text-xs font-bold"
                    >
                      Clear Clip
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => editorInputRef.current?.click()}
                    className="px-4 py-2 rounded-full bg-[#ED5B91] text-white text-xs font-bold"
                  >
                    Select Video File
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setComposerMode('post');
                      setPostType('video');
                      if (!userId) setShowAuthModal(true);
                      else setShowComposer(true);
                    }}
                    className="px-4 py-2 rounded-full bg-[#071D49] text-white text-xs font-bold"
                  >
                    Open Video Composer
                  </button>
                </div>
              )}
            </div>
          )}
 
          {/* SCREEN 6: MONETISATION */}
          {screen === 'monetisation' && (
            <div className="bg-white/85 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <h2 className="text-lg font-extrabold text-[#071D49]">Monetisation</h2>
              <p className="text-xs text-[#071D49]/65">
                Creator payout programmes (subscriptions, brand collaborations, and digital products) are currently in preparation. Your real eligibility progress is tracked below:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-white p-3.5 border border-[#071D49]/10">
                  <p className="font-bold text-[#071D49]">Account Status</p>
                  <p className="mt-1 text-[#071D49]/70">
                    {userId ? 'Active DISCOVERY Account' : 'Sign in required'}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-3.5 border border-[#071D49]/10">
                  <p className="font-bold text-[#071D49]">Audience & Content</p>
                  <p className="mt-1 text-[#071D49]/70">
                    {myFollowersCount} followers · {myPosts.length} published posts
                  </p>
                </div>
              </div>
            </div>
          )}
 
          {/* SCREEN 7: CREATOR WALLET */}
          {screen === 'wallet' && (
            <div className="bg-white/85 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-3">
              <h2 className="text-lg font-extrabold text-[#071D49]">Creator Wallet</h2>
              <p className="text-2xl font-extrabold text-[#071D49]">$0.00</p>
              <p className="text-xs text-[#071D49]/60">
                No payment gateway or payout transactions have been recorded for this account yet.
              </p>
            </div>
          )}
 
          {/* SCREEN 8: SETTINGS */}
          {screen === 'settings' && (
            <div className="bg-white/85 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#071D49]">Profile & Account Settings</h2>
                {userId && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="px-3.5 py-1.5 rounded-full bg-[#FCECF3] text-[#ED5B91] text-xs font-bold"
                  >
                    Sign Out
                  </button>
                )}
              </div>
 
              {settingsSavedBanner && (
                <p className="text-xs font-bold text-[#071D49] bg-[#FCECF3] px-3.5 py-2 rounded-2xl">
                  {settingsSavedBanner}
                </p>
              )}
 
              {!userId ? (
                <button
                  type="button"
                  onClick={() => setShowAuthModal(true)}
                  className="px-4 py-2 rounded-full bg-[#071D49] text-white text-xs font-bold"
                >
                  Sign In to Edit Profile
                </button>
              ) : (
                <form onSubmit={handleSaveSettings} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#071D49]/70 mb-1">
                      Account Email
                    </label>
                    <input
                      type="text"
                      disabled
                      value={userEmail || ''}
                      className="w-full rounded-2xl bg-slate-100 px-3.5 py-2 text-xs text-[#071D49]/60"
                    />
                  </div>
 
                  <div>
                    <label className="block text-[11px] font-bold text-[#071D49]/70 mb-1">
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
                                ? 'bg-[#071D49] text-white border-[#071D49]'
                                : 'bg-white text-[#071D49] border-[#071D49]/15'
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
                      <label className="block text-[11px] font-bold text-[#071D49]/70 mb-1">
                        Profile Picture
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                        className="w-full text-xs text-[#071D49]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#071D49]/70 mb-1">
                        Cover Photo
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                        className="w-full text-xs text-[#071D49]"
                      />
                    </div>
                  </div>
 
                  <input
                    type="text"
                    value={editFullName}
                    onChange={(e) => setEditFullName(e.target.value)}
                    placeholder="Full Name / Business Name"
                    className="w-full rounded-2xl border border-[#071D49]/15 bg-white px-3.5 py-2 text-sm text-[#071D49]"
                  />
                  <input
                    type="text"
                    value={editHandle}
                    onChange={(e) => setEditHandle(e.target.value)}
                    placeholder="Handle (without @)"
                    className="w-full rounded-2xl border border-[#071D49]/15 bg-white px-3.5 py-2 text-sm text-[#071D49]"
                  />
                  <textarea
                    rows={2}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Short Bio"
                    className="w-full rounded-2xl border border-[#071D49]/15 bg-white px-3.5 py-2 text-sm text-[#071D49]"
                  />
                  <textarea
                    rows={3}
                    value={editAbout}
                    onChange={(e) => setEditAbout(e.target.value)}
                    placeholder="About section (services, background, or mission)"
                    className="w-full rounded-2xl border border-[#071D49]/15 bg-white px-3.5 py-2 text-sm text-[#071D49]"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={editLocation}
                      onChange={(e) => setEditLocation(e.target.value)}
                      placeholder="Location (optional)"
                      className="w-full rounded-2xl border border-[#071D49]/15 bg-white px-3.5 py-2 text-xs text-[#071D49]"
                    />
                    <input
                      type="url"
                      value={editWebsite}
                      onChange={(e) => setEditWebsite(e.target.value)}
                      placeholder="Website URL (optional)"
                      className="w-full rounded-2xl border border-[#071D49]/15 bg-white px-3.5 py-2 text-xs text-[#071D49]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-5 py-2.5 rounded-full bg-[#071D49] text-white text-xs font-bold disabled:opacity-50"
                  >
                    {savingSettings ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              )}
            </div>
          )}
 
          {/* INBOX SCREEN */}
          {screen === 'inbox' && (
            <div className="bg-white/85 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#071D49]">Inbox</h2>
                {activeConversationHandle && (
                  <button
                    type="button"
                    onClick={() => setActiveConversationHandle('')}
                    className="text-xs font-bold text-[#ED5B91]"
                  >
                    All Conversations
                  </button>
                )}
              </div>
 
              {!userId ? (
                <div className="text-center py-4 space-y-2">
                  <p className="text-xs text-[#071D49]/60">Sign in to view and send messages.</p>
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className="px-4 py-2 rounded-full bg-[#071D49] text-white text-xs font-bold"
                  >
                    Sign In
                  </button>
                </div>
              ) : (
                <>
                  {/* Conversations List */}
                  {conversations.length > 0 && !activeConversationHandle && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase text-[#071D49]/55">
                        Conversations
                      </p>
                      {conversations.map((conv) => (
                        <button
                          key={conv.handle}
                          type="button"
                          onClick={() => {
                            setActiveConversationHandle(conv.handle);
                            setMsgRecipientHandle(conv.handle);
                          }}
                          className="w-full rounded-2xl bg-white border border-[#071D49]/10 p-3 flex items-center justify-between text-left hover:border-[#ED5B91]"
                        >
                          <div>
                            <p className="text-xs font-extrabold text-[#071D49]">@{conv.handle}</p>
                            <p className="text-xs text-[#071D49]/70 truncate max-w-xs">
                              {conv.lastMsg.body}
                            </p>
                          </div>
                          <span className="text-[10px] text-[#071D49]/50">
                            {formatTimeAgo(conv.lastMsg.created_at)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
 
                  {/* Active Thread or New Message Composer */}
                  <form onSubmit={handleSendMessage} className="space-y-2">
                    <input
                      type="text"
                      value={activeConversationHandle || msgRecipientHandle}
                      onChange={(e) => {
                        setActiveConversationHandle('');
                        setMsgRecipientHandle(e.target.value);
                      }}
                      placeholder="Recipient @handle"
                      className="w-full rounded-2xl border border-[#071D49]/15 bg-white px-3.5 py-2 text-xs text-[#071D49]"
                    />
 
                    {activeThreadMessages.length > 0 && (
                      <div className="space-y-2 max-h-64 overflow-y-auto p-2 rounded-2xl bg-slate-50 border border-[#071D49]/10">
                        {activeThreadMessages.map((m) => {
                          const isMine = m.sender_id === userId;
                          return (
                            <div
                              key={m.id}
                              className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs space-y-1 ${
                                  isMine
                                    ? 'bg-[#071D49] text-white'
                                    : 'bg-white border border-[#071D49]/10 text-[#071D49]'
                                }`}
                              >
                                {m.media_url && (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={m.media_url}
                                    alt="Attachment"
                                    className="max-h-40 rounded-xl object-cover"
                                  />
                                )}
                                <p>{m.body}</p>
                                <p className="text-[10px] opacity-65">
                                  {formatTimeAgo(m.created_at)}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
 
                    {msgAttachmentFile && (
                      <div className="flex items-center justify-between text-xs bg-slate-100 px-3 py-1.5 rounded-xl text-[#071D49]">
                        <span className="truncate">{msgAttachmentFile.name}</span>
                        <button
                          type="button"
                          onClick={() => setMsgAttachmentFile(null)}
                          className="text-[#ED5B91] font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    )}
 
                    <input
                      ref={msgFileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      className="hidden"
                      onChange={(e) => setMsgAttachmentFile(e.target.files?.[0] || null)}
                    />
 
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => msgFileInputRef.current?.click()}
                        className="h-9 w-9 rounded-full bg-slate-100 text-[#071D49] flex items-center justify-center shrink-0"
                        title="Attach media"
                      >
                        <ImageIcon size={15} />
                      </button>
                      <input
                        type="text"
                        value={msgBody}
                        onChange={(e) => setMsgBody(e.target.value)}
                        placeholder="Write a message..."
                        className="flex-1 rounded-full bg-white border border-[#071D49]/15 px-4 py-2 text-xs text-[#071D49]"
                      />
                      <button
                        type="submit"
                        disabled={sendingMsg}
                        className="px-4 py-2 rounded-full bg-[#071D49] text-white text-xs font-bold disabled:opacity-50"
                      >
                        {sendingMsg ? '...' : 'Send'}
                      </button>
                    </div>
                  </form>
 
                  {messages.length === 0 && (
                    <p className="text-xs text-[#071D49]/60 text-center py-4">No messages yet.</p>
                  )}
                </>
              )}
            </div>
          )}
 
          {/* NOTIFICATIONS SCREEN */}
          {screen === 'notifications' && (
            <div className="bg-white/85 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <h2 className="text-lg font-extrabold text-[#071D49]">Notifications</h2>
              {!userId ? (
                <p className="text-xs text-[#071D49]/60">Sign in to view your notifications.</p>
              ) : derivedNotifications.length === 0 ? (
                <p className="text-xs text-[#071D49]/60 py-4 text-center">
                  No notifications yet. Activity on your posts, followers, and messages will appear here.
                </p>
              ) : (
                <div className="space-y-2">
                  {derivedNotifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        if (n.type === 'message') setScreen('inbox');
                        else if (n.actor_id) openUserProfile(n.actor_id);
                      }}
                      className="w-full rounded-2xl bg-white border border-[#071D49]/10 p-3 text-left flex items-center justify-between gap-2 hover:border-[#ED5B91]"
                    >
                      <span className="text-xs font-semibold text-[#071D49]">{n.text}</span>
                      <span className="text-[10px] text-[#071D49]/50 shrink-0">
                        {formatTimeAgo(n.created_at)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
 
          {/* COMMUNITY DETAIL SCREEN */}
          {screen === 'community_detail' && activeCommunityDetailId !== null && (
            (() => {
              const comm = communityMap[activeCommunityDetailId];
              if (!comm) return null;
              const membersList = communityMembers.filter((m) => m.community_id === comm.id);
              const isJoined = joinedCommunityIds.has(comm.id);
              const commPosts = visiblePosts.filter((p) => p.community_id === comm.id);
 
              return (
                <div className="space-y-4">
                  <div className="bg-white/85 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FCECF3] text-[#ED5B91] text-[10px] font-bold">
                          {comm.category}
                        </span>
                        <h2 className="mt-1 text-xl font-extrabold text-[#071D49]">{comm.name}</h2>
                        <p className="text-xs text-[#071D49]/65">
                          {membersList.length} {membersList.length === 1 ? 'member' : 'members'}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleJoinCommunity(comm.id)}
                          className={`px-4 py-2 rounded-full text-xs font-bold ${
                            isJoined
                              ? 'bg-[#FCECF3] text-[#ED5B91]'
                              : 'bg-[#071D49] text-white'
                          }`}
                        >
                          {isJoined ? 'Joined' : 'Join Community'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!userId) {
                              setShowAuthModal(true);
                              return;
                            }
                            setComposerMode('post');
                            setPostCommunityId(String(comm.id));
                            setShowComposer(true);
                          }}
                          className="px-4 py-2 rounded-full bg-[#ED5B91] text-white text-xs font-bold"
                        >
                          + Post
                        </button>
                      </div>
                    </div>
 
                    {comm.description && (
                      <p className="text-xs text-[#071D49]/85">{comm.description}</p>
                    )}
                    {comm.rules && (
                      <div className="rounded-2xl bg-slate-50 p-3 text-xs text-[#071D49]/75">
                        <strong className="text-[#071D49]">Rules:</strong> {comm.rules}
                      </div>
                    )}
 
                    <div className="pt-2 border-t border-[#071D49]/10">
                      <p className="text-[11px] font-bold text-[#071D49]/60 mb-2">Members</p>
                      <div className="flex flex-wrap gap-2">
                        {membersList.map((m) => {
                          const memberProf = profileMap[m.user_id];
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => openUserProfile(m.user_id)}
                              className="px-3 py-1 rounded-full bg-white border border-[#071D49]/10 text-xs font-semibold text-[#071D49] hover:border-[#ED5B91]"
                            >
                              {memberProf?.full_name || memberProf?.handle || 'Member'}
                              {m.role === 'admin' ? ' · Admin' : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
 
                  {commPosts.length === 0 ? (
                    <div className="bg-white/80 rounded-3xl p-6 text-center text-xs text-[#071D49]/60">
                      No posts in this community yet.
                    </div>
                  ) : (
                    <div className="space-y-4">{commPosts.map((p) => renderPostCard(p))}</div>
                  )}
                </div>
              );
            })()
          )}
 
          {/* OWNER PROFILE & PUBLIC VISITOR PROFILE SCREENS */}
          {(screen === 'profile' || screen === 'public_profile') && (
            (() => {
              const targetId = screen === 'profile' ? userId : viewingProfileId;
              if (!targetId) {
                return (
                  <div className="bg-white/85 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 text-center space-y-2">
                    <p className="text-sm font-bold text-[#071D49]">Sign in to view your profile</p>
                    <button
                      type="button"
                      onClick={() => setShowAuthModal(true)}
                      className="px-4 py-2 rounded-full bg-[#071D49] text-white text-xs font-bold"
                    >
                      Sign In
                    </button>
                  </div>
                );
              }
 
              const targetProf = profileMap[targetId];
              const isOwner = targetId === userId;
              const targetPosts = visiblePosts.filter(
                (p) => (p.author_id || p.user_id) === targetId
              );
              const targetPhotos = targetPosts.filter(
                (p) => p.type === 'photo' || (p.media_url && p.type !== 'video')
              );
              const targetVideos = targetPosts.filter((p) => p.type === 'video');
              const targetFollowers = follows.filter((f) => f.following_id === targetId);
              const targetFollowing = follows.filter((f) => f.follower_id === targetId);
              const targetComms = communities.filter((c) =>
                communityMembers.some((m) => m.community_id === c.id && m.user_id === targetId)
              );
              const mySavedList = visiblePosts.filter((p) =>
                savedPosts.some((s) => s.post_id === p.id && s.user_id === userId)
              );
 
              return (
                <div className="space-y-4">
                  <div className="bg-white/85 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl overflow-hidden">
                    {/* Cover Photo */}
                    <div className="h-32 w-full bg-gradient-to-r from-[#071D49] via-[#1B1035] to-[#ED5B91] relative">
                      {targetProf?.cover_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={targetProf.cover_url}
                          alt="Cover"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
 
                    <div className="p-5 space-y-4">
                      <div className="flex items-end justify-between -mt-12 gap-3">
                        <div className="flex items-end gap-3">
                          {targetProf?.avatar_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={targetProf.avatar_url}
                              alt="Avatar"
                              className="h-20 w-20 rounded-full object-cover border-4 border-white bg-[#071D49]"
                            />
                          ) : (
                            <div className="h-20 w-20 rounded-full bg-[#071D49] text-white text-xl font-extrabold flex items-center justify-center border-4 border-white">
                              {getInitials(targetProf?.full_name, targetProf?.handle)}
                            </div>
                          )}
                          <div className="pb-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h2 className="text-base font-extrabold text-[#071D49]">
                                {targetProf?.full_name || 'Discovery Member'}
                              </h2>
                              <span className="px-2.5 py-0.5 rounded-full bg-[#FCECF3] text-[#ED5B91] text-[10px] font-bold">
                                {targetProf?.profile_type || 'Personal'}
                              </span>
                            </div>
                            <p className="text-xs text-[#071D49]/60">
                              {targetProf?.handle ? `@${targetProf.handle}` : isOwner ? userEmail : ''}
                            </p>
                          </div>
                        </div>
 
                        {isOwner ? (
                          <button
                            type="button"
                            onClick={() => setScreen('settings')}
                            className="px-3.5 py-1.5 rounded-full bg-[#071D49] text-white text-xs font-bold"
                          >
                            Edit Profile
                          </button>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleFollow(targetId)}
                              className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                                followingIds.has(targetId)
                                  ? 'bg-[#FCECF3] text-[#ED5B91]'
                                  : 'bg-[#071D49] text-white'
                              }`}
                            >
                              {followingIds.has(targetId) ? 'Following' : 'Follow'}
                            </button>
                            {targetProf?.handle && (
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveConversationHandle(targetProf.handle || '');
                                  setMsgRecipientHandle(targetProf.handle || '');
                                  setScreen('inbox');
                                }}
                                className="px-3.5 py-1.5 rounded-full bg-slate-100 text-[#071D49] text-xs font-bold"
                              >
                                Message
                              </button>
                            )}
                          </div>
                        )}
                      </div>
 
                      {targetProf?.bio && (
                        <p className="text-xs text-[#071D49]/85">{targetProf.bio}</p>
                      )}
 
                      <div className="flex gap-6 pt-2 border-t border-[#071D49]/8 text-xs text-[#071D49]">
                        <span>
                          <strong>{targetPosts.length}</strong> Posts
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setFollowModalTargetId(targetId);
                            setFollowModalMode('followers');
                          }}
                          className="hover:underline"
                        >
                          <strong>{targetFollowers.length}</strong> Followers
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFollowModalTargetId(targetId);
                            setFollowModalMode('following');
                          }}
                          className="hover:underline"
                        >
                          <strong>{targetFollowing.length}</strong> Following
                        </button>
                      </div>
 
                      {/* Profile Sub-tabs */}
                      <div className="flex gap-2 overflow-x-auto pt-2 border-t border-[#071D49]/8">
                        {(
                          [
                            'posts',
                            'photos',
                            'videos',
                            'communities',
                            'about',
                            ...(isOwner ? ['saved'] : []),
                          ] as ('posts' | 'photos' | 'videos' | 'communities' | 'about' | 'saved')[]
                        ).map((tab) => (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setProfileTab(tab)}
                            className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                              profileTab === tab
                                ? 'bg-[#071D49] text-white'
                                : 'bg-slate-100 text-[#071D49]/75'
                            }`}
                          >
                            {tab}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
 
                  {/* Profile Tab Content */}
                  {profileTab === 'posts' && (
                    <div className="space-y-4">
                      {targetPosts.length === 0 ? (
                        <div className="bg-white/80 rounded-3xl p-6 text-center text-xs text-[#071D49]/60">
                          No posts yet.
                        </div>
                      ) : (
                        targetPosts.map((p) => renderPostCard(p))
                      )}
                    </div>
                  )}
 
                  {profileTab === 'photos' && (
                    <div className="space-y-4">
                      {targetPhotos.length === 0 ? (
                        <div className="bg-white/80 rounded-3xl p-6 text-center text-xs text-[#071D49]/60">
                          No photos yet.
                        </div>
                      ) : (
                        targetPhotos.map((p) => renderPostCard(p))
                      )}
                    </div>
                  )}
 
                  {profileTab === 'videos' && (
                    <div className="space-y-4">
                      {targetVideos.length === 0 ? (
                        <div className="bg-white/80 rounded-3xl p-6 text-center text-xs text-[#071D49]/60">
                          No videos yet.
                        </div>
                      ) : (
                        targetVideos.map((p) => renderPostCard(p))
                      )}
                    </div>
                  )}
 
                  {profileTab === 'communities' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {targetComms.length === 0 ? (
                        <div className="bg-white/80 rounded-3xl p-6 text-center text-xs text-[#071D49]/60 col-span-full">
                          Not a member of any communities yet.
                        </div>
                      ) : (
                        targetComms.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => openCommunityDetail(c.id)}
                            className="rounded-2xl bg-white/85 p-4 text-left"
                          >
                            <p className="text-sm font-bold text-[#071D49]">{c.name}</p>
                            <p className="text-xs text-[#071D49]/60">{c.category}</p>
                          </button>
                        ))
                      )}
                    </div>
                  )}
 
                  {profileTab === 'about' && (
                    <div className="bg-white/85 rounded-3xl p-5 space-y-2 text-xs text-[#071D49]">
                      <p>
                        <strong>Category:</strong> {targetProf?.profile_type || 'Personal'}
                      </p>
                      {targetProf?.about && (
                        <p>
                          <strong>About:</strong> {targetProf.about}
                        </p>
                      )}
                      {targetProf?.location && (
                        <p>
                          <strong>Location:</strong> {targetProf.location}
                        </p>
                      )}
                      {targetProf?.website && (
                        <p>
                          <strong>Website:</strong> {targetProf.website}
                        </p>
                      )}
                    </div>
                  )}
 
                  {profileTab === 'saved' && isOwner && (
                    <div className="space-y-4">
                      {mySavedList.length === 0 ? (
                        <div className="bg-white/80 rounded-3xl p-6 text-center text-xs text-[#071D49]/60">
                          No saved posts yet.
                        </div>
                      ) : (
                        mySavedList.map((p) => renderPostCard(p))
                      )}
                    </div>
                  )}
                </div>
              );
            })()
          )}
        </main>
      </div>
 
      {/* MOBILE BOTTOM NAVIGATION — Flat Monochrome Black & White (No Glow on the 5 Buttons) */}
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/15 bg-black px-3 pt-2 pb-[calc(env(safe-area-inset-bottom)+7px)]"
      >
        <div className="mx-auto grid max-w-xl grid-cols-5 items-end">
          <button
            type="button"
            onClick={() => setScreen('home')}
            aria-label="Home"
            aria-current={screen === 'home' ? 'page' : undefined}
            className={`flex min-h-[47px] flex-col items-center justify-center gap-1 transition-colors ${
              screen === 'home' ? 'text-white' : 'text-white/55 hover:text-white/90'
            }`}
          >
            <Home size={24} strokeWidth={screen === 'home' ? 2.7 : 1.9} />
            <span className="text-[10px] font-semibold">Home</span>
          </button>
          <button
            type="button"
            onClick={() => setScreen('discover')}
            aria-label="Discover"
            aria-current={screen === 'discover' ? 'page' : undefined}
            className={`flex min-h-[47px] flex-col items-center justify-center gap-1 transition-colors ${
              screen === 'discover' ? 'text-white' : 'text-white/55 hover:text-white/90'
            }`}
          >
            <Compass size={24} strokeWidth={screen === 'discover' ? 2.7 : 1.9} />
            <span className="text-[10px] font-semibold">Discover</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!userId) {
                setShowAuthModal(true);
                return;
              }
              setComposerMode('post');
              setShowComposer(true);
            }}
            aria-label="Create"
            className="mx-auto -mt-3 flex h-[34px] w-[48px] items-center justify-center rounded-[9px] border-2 border-white bg-white text-black transition-transform active:scale-95"
          >
            <Plus size={27} strokeWidth={2.8} />
          </button>
          <button
            type="button"
            onClick={() => setScreen('inbox')}
            aria-label="Inbox"
            aria-current={screen === 'inbox' ? 'page' : undefined}
            className={`relative flex min-h-[47px] flex-col items-center justify-center gap-1 transition-colors ${
              screen === 'inbox' ? 'text-white' : 'text-white/55 hover:text-white/90'
            }`}
          >
            <Inbox size={24} strokeWidth={screen === 'inbox' ? 2.7 : 1.9} />
            <span className="text-[10px] font-semibold">Inbox</span>
            {unreadInboxCount > 0 && (
              <span className="absolute right-[calc(50%-19px)] top-0 flex h-[16px] min-w-[16px] items-center justify-center rounded-full border border-black bg-white px-1 text-[9px] font-extrabold text-black">
                {unreadInboxCount > 99 ? '99+' : unreadInboxCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setScreen('profile')}
            aria-label="Profile"
            aria-current={screen === 'profile' ? 'page' : undefined}
            className={`flex min-h-[47px] flex-col items-center justify-center gap-1 transition-colors ${
              screen === 'profile' ? 'text-white' : 'text-white/55 hover:text-white/90'
            }`}
          >
            <UserRound size={24} strokeWidth={screen === 'profile' ? 2.7 : 1.9} />
            <span className="text-[10px] font-semibold">Profile</span>
          </button>
        </div>
      </nav>
 
      {/* STORY VIEWER MODAL */}
      {activeStory && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-white/15 rounded-3xl max-w-md w-full overflow-hidden">
            <div className="p-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-full bg-[#ED5B91] text-white text-xs font-extrabold flex items-center justify-center">
                  {getInitials(
                    profileMap[activeStory.author_id]?.full_name,
                    profileMap[activeStory.author_id]?.handle
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-white">
                    {profileMap[activeStory.author_id]?.full_name || 'Member'}
                  </p>
                  <p className="text-[10px] text-white/55">
                    {formatTimeAgo(activeStory.created_at)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="text-white/70 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>
            {activeStory.media_url && (
              <div className="bg-black flex items-center justify-center">
                {activeStory.media_type === 'video' ? (
                  <video
                    src={activeStory.media_url}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[420px] w-full object-contain"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeStory.media_url}
                    alt={activeStory.caption}
                    className="max-h-[420px] w-full object-contain"
                  />
                )}
              </div>
            )}
            <div className="p-4 text-sm text-white">{activeStory.caption}</div>
          </div>
        </div>
      )}
 
      {/* FOLLOWERS / FOLLOWING LIST MODAL */}
      {followModalMode && followModalTargetId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-3 text-[#071D49]">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold capitalize">{followModalMode}</h3>
              <button
                type="button"
                onClick={() => setFollowModalMode(null)}
                className="text-sm font-bold text-[#071D49]/60"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {(followModalMode === 'followers'
                ? follows.filter((f) => f.following_id === followModalTargetId).map((f) => f.follower_id)
                : follows.filter((f) => f.follower_id === followModalTargetId).map((f) => f.following_id)
              ).map((uid) => {
                const p = profileMap[uid];
                return (
                  <button
                    key={uid}
                    type="button"
                    onClick={() => {
                      setFollowModalMode(null);
                      openUserProfile(uid);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 text-left"
                  >
                    <div>
                      <p className="text-xs font-bold">{p?.full_name || 'Member'}</p>
                      <p className="text-[11px] text-[#071D49]/60">@{p?.handle || 'user'}</p>
                    </div>
                    <ChevronRight size={14} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
 
      {/* AUTH MODAL (Sign In, Create Account, Forgot Password) */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-[#071D49]/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-sm w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <DiscoveryBrandMark />
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="text-[#071D49]/60 text-sm font-bold"
              >
                ✕
              </button>
            </div>
 
            <div className="flex rounded-full bg-slate-100 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setAuthError('');
                  setAuthNotice('');
                }}
                className={`flex-1 py-1.5 rounded-full ${
                  authMode === 'signin' ? 'bg-[#071D49] text-white' : 'text-[#071D49]/70'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError('');
                  setAuthNotice('');
                }}
                className={`flex-1 py-1.5 rounded-full ${
                  authMode === 'signup' ? 'bg-[#071D49] text-white' : 'text-[#071D49]/70'
                }`}
              >
                Create Account
              </button>
            </div>
 
            {authError && (
              <p className="text-xs text-[#ED5B91] bg-[#FCECF3] p-2.5 rounded-xl">{authError}</p>
            )}
            {authNotice && (
              <p className="text-xs text-[#071D49] bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl">
                {authNotice}
              </p>
            )}
 
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'signup' && (
                <>
                  <input
                    type="text"
                    required
                    value={authFullName}
                    onChange={(e) => setAuthFullName(e.target.value)}
                    placeholder="Full Name / Brand Name"
                    className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
                  />
                  <input
                    type="text"
                    required
                    value={authHandle}
                    onChange={(e) => setAuthHandle(e.target.value)}
                    placeholder="Handle (e.g. yourname)"
                    className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
                  />
                  <select
                    value={authProfileType}
                    onChange={(e) => setAuthProfileType(e.target.value as ProfileType)}
                    className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-xs text-[#071D49] bg-white"
                  >
                    <option value="Personal">Personal Account</option>
                    <option value="Creator">Creator Account</option>
                    <option value="Business">Business Account</option>
                    <option value="Professional">Professional Account</option>
                  </select>
                </>
              )}
 
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email address"
                className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />
 
              {authMode !== 'forgot' && (
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
                />
              )}
 
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-full bg-[#071D49] text-white text-xs font-bold disabled:opacity-50"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'signin'
                  ? 'Sign In'
                  : authMode === 'signup'
                  ? 'Create Account'
                  : 'Send Password Reset Link'}
              </button>
 
              {authMode === 'signin' && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('forgot');
                    setAuthError('');
                    setAuthNotice('');
                  }}
                  className="w-full text-center text-xs font-semibold text-[#ED5B91] hover:underline"
                >
                  Forgot password?
                </button>
              )}
            </form>
          </div>
        </div>
      )}
 
      {/* CREATE POST / STORY MODAL (Gallery + Camera + Video + Preview + Visibility + Drafts) */}
      {showComposer && (
        <div className="fixed inset-0 z-50 bg-[#071D49]/35 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-md w-full p-5 shadow-xl space-y-4 my-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#071D49]">
                {composerMode === 'story' ? 'Create Story' : 'Create Post'}
              </h3>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="text-[#071D49]/60 text-sm font-bold"
              >
                ✕
              </button>
            </div>
 
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setComposerMode('post')}
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    composerMode === 'post' ? 'bg-[#071D49] text-white' : 'bg-slate-100 text-[#071D49]'
                  }`}
                >
                  Post
                </button>
                <button
                  type="button"
                  onClick={() => setComposerMode('story')}
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    composerMode === 'story' ? 'bg-[#071D49] text-white' : 'bg-slate-100 text-[#071D49]'
                  }`}
                >
                  Story
                </button>
              </div>
 
              {/* Visibility Selector */}
              <select
                value={postVisibility}
                onChange={(e) =>
                  setPostVisibility(e.target.value as 'public' | 'followers' | 'private')
                }
                aria-label="Content visibility"
                className="rounded-full border border-[#071D49]/15 px-3 py-1 text-xs font-bold text-[#071D49] bg-white"
              >
                <option value="public">Public</option>
                <option value="followers">Followers</option>
                {composerMode === 'post' && <option value="private">Only Me</option>}
              </select>
            </div>
 
            {/* Hidden Native Device Inputs */}
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*,video/*"
              multiple={composerMode === 'post'}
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
 
            {/* Media Capture & Gallery Picker Buttons */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[#071D49]/15 bg-slate-50 py-2.5 text-[11px] font-bold text-[#071D49] hover:border-[#ED5B91]"
              >
                <Upload size={16} className="text-[#ED5B91]" />
                <span>Gallery</span>
              </button>
              <button
                type="button"
                onClick={() => cameraPhotoInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[#071D49]/15 bg-slate-50 py-2.5 text-[11px] font-bold text-[#071D49] hover:border-[#ED5B91]"
              >
                <Camera size={16} className="text-[#ED5B91]" />
                <span>Take Photo</span>
              </button>
              <button
                type="button"
                onClick={() => cameraVideoInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[#071D49]/15 bg-slate-50 py-2.5 text-[11px] font-bold text-[#071D49] hover:border-[#ED5B91]"
              >
                <Video size={16} className="text-[#ED5B91]" />
                <span>Record Video</span>
              </button>
            </div>
 
            {/* Live Media Preview Before Publishing */}
            {previewUrls.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {previewUrls.map((url, idx) => {
                  const file = selectedFiles[idx];
                  const isVid = file?.type.startsWith('video/');
                  return (
                    <div key={url} className="relative rounded-2xl overflow-hidden bg-black">
                      {isVid ? (
                        <video src={url} controls className="h-32 w-full object-cover" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={url} alt="Preview" className="h-32 w-full object-cover" />
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveComposerFile(idx)}
                        className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/75 text-white text-xs font-bold flex items-center justify-center"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
 
            <form onSubmit={handleCreateContent} className="space-y-3">
              {composerMode === 'post' && (
                <input
                  type="text"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Title (optional)"
                  className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
                />
              )}
 
              <textarea
                rows={3}
                required={selectedFiles.length === 0 && !postMediaUrl.trim()}
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                placeholder={
                  composerMode === 'story'
                    ? 'Write a story caption...'
                    : 'Write your caption or description...'
                }
                className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />
 
              <input
                type="url"
                value={postMediaUrl}
                onChange={(e) => setPostMediaUrl(e.target.value)}
                placeholder="Or paste external image/video URL (https://...)"
                className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-xs text-[#071D49]"
              />
 
              {composerMode === 'post' && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={postTag}
                    onChange={(e) => setPostTag(e.target.value)}
                    placeholder="Topic tag (e.g. Tech)"
                    className="rounded-2xl border border-[#071D49]/15 px-3 py-2 text-xs text-[#071D49]"
                  />
                  <select
                    value={postCommunityId}
                    onChange={(e) => setPostCommunityId(e.target.value)}
                    className="rounded-2xl border border-[#071D49]/15 px-3 py-2 text-xs text-[#071D49] bg-white"
                  >
                    <option value="">No Community</option>
                    {communities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
 
              {uploadStatus && (
                <p className="text-xs font-semibold text-[#ED5B91]">{uploadStatus}</p>
              )}
 
              <div className="flex gap-2">
                {composerMode === 'post' && (
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="px-4 py-2.5 rounded-full bg-slate-100 text-[#071D49] text-xs font-bold"
                  >
                    Save Draft
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submittingPost}
                  className="flex-1 py-2.5 rounded-full bg-[#ED5B91] text-white text-xs font-bold disabled:opacity-50"
                >
                  {submittingPost ? 'Publishing...' : 'Publish'}
                </button>
              </div>
            </form>
 
            {/* Saved Drafts List */}
            {composerMode === 'post' && drafts.length > 0 && (
              <div className="pt-2 border-t border-[#071D49]/10 space-y-1.5">
                <p className="text-[11px] font-bold text-[#071D49]/60">
                  Saved Drafts ({drafts.length})
                </p>
                {drafts.slice(0, 3).map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-1.5 text-xs text-[#071D49]"
                  >
                    <span className="truncate">{d.title || d.body || 'Untitled draft'}</span>
                    <button
                      type="button"
                      onClick={() => handleLoadDraft(d)}
                      className="text-[#ED5B91] font-bold ml-2 shrink-0"
                    >
                      Resume
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
 
      {/* CREATE COMMUNITY MODAL */}
      {showCommunityModal && (
        <div className="fixed inset-0 z-50 bg-[#071D49]/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#071D49]">Create Community</h3>
              <button
                type="button"
                onClick={() => setShowCommunityModal(false)}
                className="text-[#071D49]/60 text-sm font-bold"
              >
                ✕
              </button>
            </div>
 
            <form onSubmit={handleCreateCommunity} className="space-y-3">
              <input
                type="text"
                required
                value={commName}
                onChange={(e) => setCommName(e.target.value)}
                placeholder="Community Name"
                className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />
              <select
                value={commCategory}
                onChange={(e) => setCommCategory(e.target.value)}
                className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49] bg-white"
              >
                <option value="Technology">Technology</option>
                <option value="Lifestyle">Lifestyle</option>
                <option value="Education">Education</option>
                <option value="Creativity">Creativity</option>
                <option value="Business">Business</option>
              </select>
              <textarea
                rows={3}
                value={commDesc}
                onChange={(e) => setCommDesc(e.target.value)}
                placeholder="Description"
                className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />
              <textarea
                rows={2}
                value={commRules}
                onChange={(e) => setCommRules(e.target.value)}
                placeholder="Community rules (optional)"
                className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-xs text-[#071D49]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#071D49] text-white text-xs font-bold"
              >
                Create Community
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
