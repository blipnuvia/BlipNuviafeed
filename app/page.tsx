'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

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
  | 'profile';

type HomeTab = 'For You' | 'Following' | 'Communities' | 'Explore';

interface Profile {
  id: string;
  full_name: string | null;
  handle: string | null;
  bio: string | null;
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
  created_at: string;
}

interface MessageItem {
  id: number;
  sender_id: string;
  recipient_handle: string;
  body: string;
  created_at: string;
}

const GLASS_CARD =
  'bg-white/75 backdrop-blur-xl border border-[#071D49]/12 shadow-[0_10px_30px_rgba(7,29,73,0.06),inset_0_1px_0_rgba(255,255,255,0.9)]';

const GLASS_PILL =
  'bg-white/70 hover:bg-white/95 backdrop-blur-md border border-[#071D49]/15 text-[#071D49] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]';

const PINK_GLOW_BTN =
  'bg-gradient-to-r from-[#ED5B91] to-[#D9437B] text-white border border-white/60 shadow-[0_6px_22px_rgba(237,91,145,0.38)]';

const NAVY_GLOW_BTN =
  'bg-gradient-to-r from-[#071D49] to-[#113173] text-white border border-white/40 shadow-[0_6px_20px_rgba(7,29,73,0.22)]';

function DiscoveryLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative h-11 w-11 rounded-2xl p-[1.5px] bg-gradient-to-br from-[#ED5B91] via-[#F79AB9] to-[#071D49] shadow-[0_6px_20px_rgba(237,91,145,0.32)]">
        <div className="h-full w-full rounded-[14.5px] bg-white/90 backdrop-blur-md flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_25%,rgba(237,91,145,0.22),transparent_65%)]" />
          <svg
            viewBox="0 0 64 64"
            className="relative z-10 h-7 w-7 overflow-visible"
            role="img"
            aria-label="Discovery futuristic glowing ribbon logo"
          >
            <defs>
              <linearGradient id="discPinkNavyRibbon" x1="10%" y1="10%" x2="90%" y2="90%">
                <stop offset="0%" stopColor="#ED5B91" />
                <stop offset="55%" stopColor="#D63B76" />
                <stop offset="100%" stopColor="#071D49" />
              </linearGradient>
              <filter id="discPinkGlow" x="-35%" y="-35%" width="170%" height="170%">
                <feGaussianBlur stdDeviation="2.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <path
              d="M16 11 H31 C45.5 11 53 19.5 53 32 C53 44.5 45.5 53 31 53 H16 C13.8 53 12 51.2 12 49 V15 C12 12.8 13.8 11 16 11 Z"
              fill="none"
              stroke="url(#discPinkNavyRibbon)"
              strokeWidth="6.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#discPinkGlow)"
            />
            <path
              d="M21.5 20.5 H30.5 C38.8 20.5 43.2 25.2 43.2 32 C43.2 38.8 38.8 43.5 30.5 43.5 H21.5 Z"
              fill="#ED5B91"
              fillOpacity="0.18"
              stroke="#071D49"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle
              cx="49"
              cy="15"
              r="3"
              fill="#ED5B91"
              filter="url(#discPinkGlow)"
            />
          </svg>
        </div>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="text-[19px] font-extrabold tracking-tight text-[#071D49]">
              Discovery
            </span>
            <span className="h-2 w-2 rounded-full bg-[#ED5B91] shadow-[0_0_10px_rgba(237,91,145,0.85)]" />
          </div>
          <span className="mt-0.5 text-[10px] font-semibold tracking-wide text-[#071D49]/65">
            Discover · Connect · Belong
          </span>
        </div>
      )}
    </div>
  );
}

function DiscoveryAIRobot({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'lg' ? 'h-20 w-20' : size === 'sm' ? 'h-10 w-10' : 'h-14 w-14';
  return (
    <div
      className={`${dims} rounded-2xl p-[1.5px] bg-gradient-to-br from-[#ED5B91] via-[#F48FB5] to-[#071D49] shadow-[0_8px_24px_rgba(237,91,145,0.28)] flex-shrink-0`}
    >
      <div className="h-full w-full rounded-[14.5px] bg-white/90 backdrop-blur-md flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(237,91,145,0.2),transparent_65%)]" />
        <svg
          viewBox="0 0 64 64"
          className="relative z-10 h-4/5 w-4/5 overflow-visible"
          aria-label="Discovery AI Futuristic Robot Assistant"
        >
          <defs>
            <filter id="aiPulseGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="1.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Futuristic Antenna */}
          <line
            x1="32"
            y1="6"
            x2="32"
            y2="14"
            stroke="#071D49"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cx="32"
            cy="5"
            r="3.8"
            fill="#ED5B91"
            filter="url(#aiPulseGlow)"
          />

          {/* Glowing Glass Ear Pods */}
          <rect x="6" y="25" width="6" height="14" rx="3" fill="#ED5B91" />
          <rect x="52" y="25" width="6" height="14" rx="3" fill="#ED5B91" />

          {/* Robot Shell */}
          <rect x="12" y="15" width="40" height="32" rx="12" fill="#071D49" />
          <rect x="17" y="21" width="30" height="17" rx="8" fill="#FFFFFF" />

          {/* Glowing Eyes */}
          <circle cx="25.5" cy="29.5" r="3.2" fill="#071D49" />
          <circle cx="38.5" cy="29.5" r="3.2" fill="#071D49" />
          <circle cx="26.6" cy="28.3" r="1.3" fill="#ED5B91" filter="url(#aiPulseGlow)" />
          <circle cx="39.6" cy="28.3" r="1.3" fill="#ED5B91" filter="url(#aiPulseGlow)" />

          {/* Smile */}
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

  // Auth & User State
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authHandle, setAuthHandle] = useState('');
  const [authError, setAuthError] = useState('');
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

  // Post Composer
  const [showComposer, setShowComposer] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postTag, setPostTag] = useState('General');
  const [postType, setPostType] = useState<'text' | 'photo' | 'video'>('text');
  const [postMediaUrl, setPostMediaUrl] = useState('');
  const [postCommunityId, setPostCommunityId] = useState<string>('');
  const [submittingPost, setSubmittingPost] = useState(false);

  // Community Creation
  const [showCommunityModal, setShowCommunityModal] = useState(false);
  const [commName, setCommName] = useState('');
  const [commCategory, setCommCategory] = useState('Technology');
  const [commDesc, setCommDesc] = useState('');
  const [commRules, setCommRules] = useState('');
  const [selectedCommunityId, setSelectedCommunityId] = useState<number | null>(null);

  // Comments
  const [openCommentsPostId, setOpenCommentsPostId] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');

  // Messages
  const [msgRecipientHandle, setMsgRecipientHandle] = useState('');
  const [msgBody, setMsgBody] = useState('');

  // Profile / Settings Edit
  const [editFullName, setEditFullName] = useState('');
  const [editHandle, setEditHandle] = useState('');
  const [editBio, setEditBio] = useState('');
  const [settingsSavedBanner, setSettingsSavedBanner] = useState('');

  // Discovery AI State
  const [aiMessages, setAiMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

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
      if (storiesRes.data) setStories(storiesRes.data);
      if (communitiesRes.data) setCommunities(communitiesRes.data);
      if (membersRes.data) setCommunityMembers(membersRes.data);

      const uid = activeUid !== undefined ? activeUid : userId;
      if (uid) {
        const msgRes = await supabase
          .from('messages')
          .select('*')
          .order('created_at', { ascending: false });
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
    }
  }, [currentUserProfile]);

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setAuthError('');
    setAuthLoading(true);

    try {
      if (authMode === 'signup') {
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
          });
        }
        setShowAuthModal(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (error) throw error;
        setShowAuthModal(false);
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

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    const text = postBody.trim();
    if (!text && !postTitle.trim()) return;

    setSubmittingPost(true);
    try {
      const commId = postCommunityId ? Number(postCommunityId) : null;
      const { error } = await supabase.from('posts').insert({
        user_id: userId,
        author_id: userId,
        tag: postTag.trim() || 'General',
        title: postTitle.trim() || null,
        body: text,
        content: text,
        type: postType,
        media_url: postMediaUrl.trim() || null,
        community_id: commId,
      });
      if (error) throw error;

      setPostTitle('');
      setPostBody('');
      setPostMediaUrl('');
      setPostCommunityId('');
      setShowComposer(false);
      await loadAllData(userId);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Could not publish post.');
    } finally {
      setSubmittingPost(false);
    }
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
    await loadAllData(userId);
  }

  async function handleAddComment(postId: number) {
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }
    const body = commentText.trim();
    if (!body) return;

    await supabase.from('comments').insert({
      post_id: postId,
      author_id: userId,
      body,
    });
    setCommentText('');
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
    const handle = msgRecipientHandle.trim().replace(/^@/, '');
    const body = msgBody.trim();
    if (!handle || !body) return;

    const { error } = await supabase.from('messages').insert({
      sender_id: userId,
      recipient_handle: handle,
      body,
    });
    if (error) {
      alert(error.message);
      return;
    }
    setMsgBody('');
    await loadAllData(userId);
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId) return;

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
    });

    if (error) {
      alert(error.message);
      return;
    }

    setSettingsSavedBanner('Profile settings saved.');
    setTimeout(() => setSettingsSavedBanner(''), 3000);
    await loadAllData(userId);
  }

  async function handleAskAI(promptOverride?: string) {
    const prompt = (promptOverride ?? aiInput).trim();
    if (!prompt || aiLoading) return;

    setAiMessages((prev) => [...prev, { role: 'user', text: prompt }]);
    if (!promptOverride) setAiInput('');
    setAiLoading(true);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: data?.error || 'Discovery AI is temporarily unavailable. Please try again shortly.',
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
        { role: 'assistant', text: 'Network error reaching Discovery AI.' },
      ]);
    } finally {
      setAiLoading(false);
    }
  }

  const followingIds = useMemo(() => {
    if (!userId) return new Set<string>();
    return new Set(
      follows.filter((f) => f.follower_id === userId).map((f) => f.following_id)
    );
  }, [follows, userId]);

  const joinedCommunityIds = useMemo(() => {
    if (!userId) return new Set<number>();
    return new Set(
      communityMembers.filter((m) => m.user_id === userId).map((m) => m.community_id)
    );
  }, [communityMembers, userId]);

  const filteredPosts = useMemo(() => {
    let list = [...posts];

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

    const q = searchQuery.trim().toLowerCase();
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
    posts,
    homeTab,
    followingIds,
    selectedCommunityId,
    searchQuery,
    profileMap,
    communityMap,
  ]);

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

  const unreadInboxCount = useMemo(() => {
    if (!currentUserProfile?.handle) return 0;
    return messages.filter(
      (m) =>
        m.recipient_handle.toLowerCase() === currentUserProfile.handle?.toLowerCase() &&
        m.sender_id !== userId
    ).length;
  }, [messages, currentUserProfile, userId]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(237,91,145,0.12),transparent_42%),radial-gradient(circle_at_top_left,rgba(7,29,73,0.08),transparent_45%),#FFFFFF] text-[#071D49] pb-24 md:pb-8">
      {/* FROSTED GLASS TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-30 bg-white/75 backdrop-blur-xl border-b border-[#071D49]/10 shadow-[0_4px_20px_rgba(7,29,73,0.04)]">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setScreen('home');
              setSelectedCommunityId(null);
            }}
            className="text-left focus:outline-none"
          >
            <DiscoveryLogo />
          </button>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Discovery posts, people, or communities..."
                className="w-full rounded-full bg-white/75 backdrop-blur-md border border-[#071D49]/15 pl-10 pr-4 py-2 text-sm text-[#071D49] placeholder:text-[#071D49]/45 focus:outline-none focus:border-[#ED5B91] focus:bg-white/95"
              />
              <span className="absolute left-3.5 top-2.5 text-[#071D49]/50 text-sm">🔍</span>
            </div>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setScreen('ai')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition ${
                screen === 'ai' ? PINK_GLOW_BTN : GLASS_PILL
              }`}
            >
              <span>✨</span>
              <span>AI</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('studio')}
              className={`hidden sm:inline-flex px-3 py-1.5 rounded-full text-xs font-bold transition ${
                screen === 'studio' ? NAVY_GLOW_BTN : GLASS_PILL
              }`}
            >
              Studio
            </button>

            <button
              type="button"
              onClick={() => setScreen('notifications')}
              aria-label="Notifications"
              className={`relative h-9 w-9 rounded-full flex items-center justify-center text-sm ${GLASS_PILL}`}
            >
              🔔
              {unreadInboxCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#ED5B91] text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_10px_rgba(237,91,145,0.75)]">
                  {unreadInboxCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setScreen('inbox')}
              aria-label="Messages"
              className={`h-9 w-9 rounded-full flex items-center justify-center text-sm ${GLASS_PILL}`}
            >
              ✉️
            </button>

            {userId ? (
              <button
                type="button"
                onClick={() => setScreen('profile')}
                className="h-9 w-9 rounded-full bg-[#071D49] text-white text-xs font-bold flex items-center justify-center border-2 border-[#ED5B91] shadow-[0_0_12px_rgba(237,91,145,0.4)]"
                title={currentUserProfile?.full_name || 'Your Profile'}
              >
                {getInitials(currentUserProfile?.full_name, currentUserProfile?.handle)}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setShowAuthModal(true);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${NAVY_GLOW_BTN}`}
              >
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Mobile Search Bar */}
        {screen === 'home' && (
          <div className="md:hidden px-4 pb-3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Discovery..."
                className="w-full rounded-full bg-white/80 backdrop-blur-md border border-[#071D49]/15 pl-9 pr-4 py-2 text-sm text-[#071D49] placeholder:text-[#071D49]/45 focus:outline-none focus:border-[#ED5B91] focus:bg-white"
              />
              <span className="absolute left-3 top-2.5 text-[#071D49]/50 text-xs">🔍</span>
            </div>
          </div>
        )}
      </header>

      {/* MAIN WORKSPACE */}
      <div className="max-w-5xl mx-auto px-4 pt-4 grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Desktop Left Glass Sidebar */}
        <aside className="hidden md:flex md:col-span-3 flex-col gap-1.5 sticky top-20 self-start">
          {(
            [
              { id: 'home', label: 'Home', icon: '🏠' },
              { id: 'discover', label: 'Discover', icon: '🧭' },
              { id: 'ai', label: 'Discovery AI', icon: '🤖' },
              { id: 'studio', label: 'Creator Studio', icon: '📊' },
              { id: 'editor', label: 'Video Editor', icon: '🎬' },
              { id: 'monetisation', label: 'Monetisation', icon: '💎' },
              { id: 'wallet', label: 'Creator Wallet', icon: '👛' },
              { id: 'settings', label: 'Settings', icon: '⚙️' },
            ] as { id: Screen; label: string; icon: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScreen(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold transition ${
                screen === item.id
                  ? NAVY_GLOW_BTN
                  : 'bg-white/55 hover:bg-white/85 backdrop-blur-md border border-[#071D49]/10 text-[#071D49]'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              if (!userId) setShowAuthModal(true);
              else setShowComposer(true);
            }}
            className={`mt-3 w-full py-3 rounded-full text-sm font-bold transition ${PINK_GLOW_BTN}`}
          >
            + Create Post
          </button>
        </aside>

        {/* CENTER CONTENT COLUMN */}
        <main className="md:col-span-9 space-y-5">
          {/* SCREEN 1: HOME */}
          {screen === 'home' && (
            <>
              {/* Feed Tabs: For You | Following | Communities | Explore */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {(['For You', 'Following', 'Communities', 'Explore'] as HomeTab[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setHomeTab(tab);
                      if (tab !== 'Communities') setSelectedCommunityId(null);
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
                      homeTab === tab ? PINK_GLOW_BTN : GLASS_PILL
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Glass Stories Row (Real user stories only, no fake users) */}
              <section className={`${GLASS_CARD} rounded-2xl p-3.5`}>
                <div className="flex items-center gap-3 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => {
                      if (!userId) setShowAuthModal(true);
                      else setShowComposer(true);
                    }}
                    className="flex flex-col items-center gap-1.5 flex-shrink-0"
                  >
                    <div className="h-14 w-14 rounded-full border-2 border-dashed border-[#ED5B91] bg-white/75 backdrop-blur-md flex items-center justify-center text-[#ED5B91] text-xl font-bold shadow-[0_0_14px_rgba(237,91,145,0.22)]">
                      +
                    </div>
                    <span className="text-[11px] font-semibold text-[#071D49]">Create</span>
                  </button>

                  {stories.length === 0 ? (
                    <div className="text-xs text-[#071D49]/65 pl-2">
                      No active stories yet. Real user stories will appear here when posted.
                    </div>
                  ) : (
                    stories.map((story) => {
                      const author = profileMap[story.author_id];
                      return (
                        <div
                          key={story.id}
                          className="flex flex-col items-center gap-1.5 flex-shrink-0 max-w-[72px]"
                        >
                          <div className="h-14 w-14 rounded-full p-[2px] bg-gradient-to-tr from-[#ED5B91] to-[#071D49] shadow-[0_4px_14px_rgba(237,91,145,0.28)]">
                            <div className="h-full w-full rounded-full bg-white/90 flex items-center justify-center text-xs font-bold text-[#071D49]">
                              {getInitials(author?.full_name, author?.handle)}
                            </div>
                          </div>
                          <span className="text-[11px] font-medium text-[#071D49] truncate w-full text-center">
                            {author?.full_name || author?.handle || 'Member'}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              {/* Communities Bar when Communities Tab is active */}
              {homeTab === 'Communities' && (
                <section className={`${GLASS_CARD} rounded-2xl p-4 space-y-3`}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-extrabold text-[#071D49]">
                        Discovery Communities
                      </h2>
                      <p className="text-xs text-[#071D49]/65">
                        Join real topic spaces or launch your own community.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!userId) setShowAuthModal(true);
                        else setShowCommunityModal(true);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${PINK_GLOW_BTN}`}
                    >
                      + New Community
                    </button>
                  </div>

                  {communities.length === 0 ? (
                    <p className="text-xs text-[#071D49]/65 py-2">
                      No communities created yet. Be the first to create a real community on Discovery.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {communities.map((comm) => {
                        const isJoined = joinedCommunityIds.has(comm.id);
                        const memberCount = communityMembers.filter(
                          (m) => m.community_id === comm.id
                        ).length;
                        const isSelected = selectedCommunityId === comm.id;

                        return (
                          <div
                            key={comm.id}
                            className={`rounded-2xl p-3.5 bg-white/80 backdrop-blur-md border transition ${
                              isSelected
                                ? 'border-[#ED5B91] ring-2 ring-[#ED5B91]/25'
                                : 'border-[#071D49]/12'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedCommunityId(isSelected ? null : comm.id)
                                }
                                className="text-left"
                              >
                                <span className="inline-block px-2 py-0.5 rounded-full bg-[#071D49]/8 text-[#071D49] text-[10px] font-bold">
                                  {comm.category}
                                </span>
                                <h3 className="mt-1 text-sm font-bold text-[#071D49]">
                                  {comm.name}
                                </h3>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleJoinCommunity(comm.id)}
                                className={`px-3 py-1 rounded-full text-xs font-bold ${
                                  isJoined ? GLASS_PILL : NAVY_GLOW_BTN
                                }`}
                              >
                                {isJoined ? 'Joined' : 'Join'}
                              </button>
                            </div>
                            {comm.description && (
                              <p className="mt-1.5 text-xs text-[#071D49]/75 line-clamp-2">
                                {comm.description}
                              </p>
                            )}
                            <div className="mt-2 flex items-center justify-between text-[11px] text-[#071D49]/60">
                              <span>
                                {memberCount} {memberCount === 1 ? 'member' : 'members'}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedCommunityId(isSelected ? null : comm.id)
                                }
                                className="font-semibold text-[#ED5B91]"
                              >
                                {isSelected ? 'Show all posts' : 'Filter feed →'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* Glass Composer Bar */}
              <div className={`${GLASS_CARD} rounded-2xl p-3.5 flex items-center justify-between gap-3`}>
                <button
                  type="button"
                  onClick={() => {
                    if (!userId) setShowAuthModal(true);
                    else setShowComposer(true);
                  }}
                  className="flex-1 text-left text-sm text-[#071D49]/60 bg-white/80 hover:bg-white border border-[#071D49]/12 rounded-full px-4 py-2.5 transition"
                >
                  Share an idea, photo link, video, or community update...
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!userId) setShowAuthModal(true);
                    else setShowComposer(true);
                  }}
                  className={`px-4 py-2.5 rounded-full text-xs font-bold ${NAVY_GLOW_BTN}`}
                >
                  Post
                </button>
              </div>

              {dbError && (
                <div className="rounded-2xl border border-[#ED5B91] bg-white/85 backdrop-blur-md p-4 text-xs text-[#071D49]">
                  <strong>Database Notice:</strong> {dbError}
                </div>
              )}

              {/* Mixed Content Feed */}
              {loadingData ? (
                <div className={`${GLASS_CARD} rounded-2xl p-8 text-center text-sm text-[#071D49]/70`}>
                  Loading real Discovery posts...
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className={`${GLASS_CARD} rounded-2xl p-8 text-center space-y-2`}>
                  <p className="text-base font-bold text-[#071D49]">No posts yet.</p>
                  <p className="text-xs text-[#071D49]/65 max-w-md mx-auto">
                    {homeTab === 'Following'
                      ? 'Follow creators or members to see their real posts here.'
                      : homeTab === 'Communities'
                      ? 'No community posts yet. Create a community and publish the first post.'
                      : 'Discovery only displays genuine registered posts. Sign in to publish the first post.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredPosts.map((post) => {
                    const authorUid = post.author_id || post.user_id || '';
                    const author = profileMap[authorUid];
                    const postCommunity = post.community_id
                      ? communityMap[post.community_id]
                      : null;
                    const postLikesList = likes.filter((l) => l.post_id === post.id);
                    const isLiked = Boolean(
                      userId && postLikesList.some((l) => l.user_id === userId)
                    );
                    const postCommentsList = comments.filter((c) => c.post_id === post.id);
                    const isSaved = Boolean(
                      userId &&
                        savedPosts.some((s) => s.post_id === post.id && s.user_id === userId)
                    );
                    const isFollowingAuthor = Boolean(userId && followingIds.has(authorUid));
                    const bodyText = post.body || post.content || '';

                    return (
                      <article
                        key={post.id}
                        className={`${GLASS_CARD} rounded-2xl p-4 space-y-3`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-[#071D49] text-white text-xs font-bold flex items-center justify-center border border-[#ED5B91]/50">
                              {getInitials(author?.full_name, author?.handle)}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-sm font-bold text-[#071D49]">
                                  {author?.full_name || 'Discovery Member'}
                                </span>
                                {author?.handle && (
                                  <span className="text-xs text-[#071D49]/55">
                                    @{author.handle}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-[#071D49]/60">
                                <span>{formatTimeAgo(post.created_at)}</span>
                                {postCommunity && (
                                  <span className="px-2 py-0.5 rounded-full bg-[#ED5B91]/15 text-[#ED5B91] font-semibold">
                                    {postCommunity.name}
                                  </span>
                                )}
                                {post.tag && !postCommunity && (
                                  <span className="px-2 py-0.5 rounded-full bg-white/80 border border-[#071D49]/10 text-[#071D49] font-medium">
                                    #{post.tag}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {authorUid && authorUid !== userId && (
                            <button
                              type="button"
                              onClick={() => handleToggleFollow(authorUid)}
                              className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                                isFollowingAuthor ? GLASS_PILL : NAVY_GLOW_BTN
                              }`}
                            >
                              {isFollowingAuthor ? 'Following' : 'Follow'}
                            </button>
                          )}
                        </div>

                        {post.title && (
                          <h3 className="text-base font-bold text-[#071D49]">{post.title}</h3>
                        )}
                        {bodyText && (
                          <p className="text-sm text-[#071D49]/85 whitespace-pre-line leading-relaxed">
                            {bodyText}
                          </p>
                        )}

                        {post.media_url && (
                          <div className="rounded-xl overflow-hidden border border-[#071D49]/12 bg-white/60">
                            {post.type === 'video' ? (
                              <video
                                src={post.media_url}
                                controls
                                className="w-full max-h-96 object-cover"
                              />
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={post.media_url}
                                alt={post.title || 'Discovery post media'}
                                className="w-full max-h-96 object-cover"
                              />
                            )}
                          </div>
                        )}

                        <div className="pt-2 border-t border-[#071D49]/10 flex items-center justify-between text-xs font-semibold text-[#071D49]/75">
                          <div className="flex items-center gap-5">
                            <button
                              type="button"
                              onClick={() => handleToggleLike(post.id)}
                              className={`flex items-center gap-1.5 transition ${
                                isLiked ? 'text-[#ED5B91] font-bold' : 'hover:text-[#071D49]'
                              }`}
                            >
                              <span>{isLiked ? '❤️' : '🤍'}</span>
                              <span>{postLikesList.length}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setOpenCommentsPostId(
                                  openCommentsPostId === post.id ? null : post.id
                                )
                              }
                              className="flex items-center gap-1.5 hover:text-[#071D49]"
                            >
                              <span>💬</span>
                              <span>{postCommentsList.length}</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleSave(post.id)}
                            className={`flex items-center gap-1 ${
                              isSaved ? 'text-[#ED5B91] font-bold' : 'hover:text-[#071D49]'
                            }`}
                          >
                            <span>{isSaved ? '🔖 Saved' : '📑 Save'}</span>
                          </button>
                        </div>

                        {openCommentsPostId === post.id && (
                          <div className="pt-3 border-t border-[#071D49]/10 space-y-3">
                            {postCommentsList.length === 0 ? (
                              <p className="text-xs text-[#071D49]/55">No comments yet.</p>
                            ) : (
                              <div className="space-y-2">
                                {postCommentsList.map((c) => {
                                  const cAuthor = profileMap[c.author_id];
                                  return (
                                    <div
                                      key={c.id}
                                      className="rounded-xl bg-white/80 border border-[#071D49]/10 px-3 py-2 text-xs"
                                    >
                                      <span className="font-bold text-[#071D49] mr-1.5">
                                        {cAuthor?.full_name || cAuthor?.handle || 'Member'}:
                                      </span>
                                      <span className="text-[#071D49]/80">{c.body}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                                placeholder="Write a comment..."
                                className="flex-1 rounded-full bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-xs text-[#071D49] focus:outline-none focus:border-[#ED5B91]"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddComment(post.id)}
                                className={`px-3.5 py-2 rounded-full text-xs font-bold ${NAVY_GLOW_BTN}`}
                              >
                                Send
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* SCREEN 2: DISCOVER */}
          {screen === 'discover' && (
            <div className="space-y-5">
              <div className="rounded-2xl bg-gradient-to-r from-[#071D49] via-[#102E6B] to-[#ED5B91] text-white p-5 flex items-center justify-between gap-4 shadow-[0_12px_28px_rgba(7,29,73,0.18)]">
                <div className="space-y-2">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider">
                    Discovery AI
                  </span>
                  <h2 className="text-lg font-extrabold">Ask, Create, Explore</h2>
                  <p className="text-xs text-white/90 max-w-md">
                    Brainstorm post ideas, draft scripts, and explore topics with your futuristic Discovery assistant.
                  </p>
                  <button
                    type="button"
                    onClick={() => setScreen('ai')}
                    className={`mt-1 px-4 py-2 rounded-full text-xs font-bold ${PINK_GLOW_BTN}`}
                  >
                    Chat Now →
                  </button>
                </div>
                <DiscoveryAIRobot size="lg" />
              </div>

              <section className="space-y-3">
                <h3 className="text-base font-extrabold text-[#071D49]">Explore Topics</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { name: 'Technology', desc: 'Software, AI & innovation' },
                    { name: 'Lifestyle', desc: 'Daily routines & culture' },
                    { name: 'Education', desc: 'Courses, skills & tutorials' },
                    { name: 'Creativity', desc: 'Design, art & storytelling' },
                    { name: 'Business', desc: 'Startups, trade & leadership' },
                    { name: 'Communities', desc: 'Groups & shared interests' },
                  ].map((topic) => (
                    <button
                      key={topic.name}
                      type="button"
                      onClick={() => {
                        if (topic.name === 'Communities') {
                          setHomeTab('Communities');
                        } else {
                          setSearchQuery(topic.name);
                          setHomeTab('For You');
                        }
                        setScreen('home');
                      }}
                      className={`${GLASS_CARD} text-left p-4 rounded-2xl hover:border-[#ED5B91] transition`}
                    >
                      <p className="text-sm font-bold text-[#071D49]">{topic.name}</p>
                      <p className="mt-1 text-xs text-[#071D49]/65">{topic.desc}</p>
                    </button>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-[#071D49]">Communities</h3>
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

                {communities.length === 0 ? (
                  <div className={`${GLASS_CARD} rounded-2xl p-5 text-xs text-[#071D49]/65`}>
                    No communities yet. Create the first real community for your topic or audience.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {communities.map((comm) => {
                      const isJoined = joinedCommunityIds.has(comm.id);
                      const count = communityMembers.filter(
                        (m) => m.community_id === comm.id
                      ).length;
                      return (
                        <div
                          key={comm.id}
                          className={`${GLASS_CARD} rounded-2xl p-4 flex items-center justify-between gap-3`}
                        >
                          <div>
                            <p className="text-sm font-bold text-[#071D49]">{comm.name}</p>
                            <p className="text-xs text-[#071D49]/65">
                              {comm.category} · {count} {count === 1 ? 'member' : 'members'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleJoinCommunity(comm.id)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                              isJoined ? GLASS_PILL : NAVY_GLOW_BTN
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

              <section className="space-y-3">
                <h3 className="text-base font-extrabold text-[#071D49]">People & Creators</h3>
                {profiles.length === 0 ? (
                  <div className={`${GLASS_CARD} rounded-2xl p-5 text-xs text-[#071D49]/65`}>
                    No registered profiles yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {profiles.map((prof) => {
                      const isFollowing = followingIds.has(prof.id);
                      return (
                        <div
                          key={prof.id}
                          className={`${GLASS_CARD} rounded-2xl p-4 flex items-center justify-between gap-3`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-10 w-10 rounded-full bg-[#071D49] text-white text-xs font-bold flex items-center justify-center flex-shrink-0 border border-[#ED5B91]/50">
                              {getInitials(prof.full_name, prof.handle)}
                            </div>
                            <div className="truncate">
                              <p className="text-sm font-bold text-[#071D49] truncate">
                                {prof.full_name || 'Discovery Member'}
                              </p>
                              <p className="text-xs text-[#071D49]/60 truncate">
                                {prof.handle ? `@${prof.handle}` : 'Member'}
                              </p>
                            </div>
                          </div>
                          {prof.id !== userId && (
                            <button
                              type="button"
                              onClick={() => handleToggleFollow(prof.id)}
                              className={`px-3 py-1.5 rounded-full text-xs font-bold flex-shrink-0 ${
                                isFollowing ? GLASS_PILL : NAVY_GLOW_BTN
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
            </div>
          )}

          {/* SCREEN 3: DISCOVERY AI */}
          {screen === 'ai' && (
            <div className={`${GLASS_CARD} rounded-2xl p-5 space-y-4`}>
              <div className="flex items-center gap-3.5 border-b border-[#071D49]/10 pb-4">
                <DiscoveryAIRobot size="md" />
                <div>
                  <h2 className="text-base font-extrabold text-[#071D49]">Discovery AI</h2>
                  <p className="text-xs text-[#071D49]/65">
                    Hello{currentUserProfile?.full_name ? ` ${currentUserProfile.full_name}` : ''}! How can I help you create or learn today?
                  </p>
                </div>
              </div>

              {aiMessages.length === 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    'Get content ideas for my Discovery profile',
                    'Write a short video script about technology',
                    'Help me write a welcoming post for my community',
                    'Explain how creators build engaged audiences',
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => handleAskAI(suggestion)}
                      className={`${GLASS_PILL} text-left p-3 rounded-xl text-xs font-semibold transition`}
                    >
                      ✨ {suggestion}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {aiMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                        msg.role === 'user'
                          ? NAVY_GLOW_BTN
                          : 'bg-white/85 backdrop-blur-md border border-[#071D49]/12 text-[#071D49]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div className="text-xs text-[#071D49]/65 animate-pulse">
                    Discovery AI is thinking...
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskAI();
                }}
                className="flex items-center gap-2 pt-2 border-t border-[#071D49]/10"
              >
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Ask Discovery AI..."
                  className="flex-1 rounded-full bg-white/85 backdrop-blur-md border border-[#071D49]/15 px-4 py-2.5 text-sm text-[#071D49] focus:outline-none focus:border-[#ED5B91]"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className={`px-5 py-2.5 rounded-full text-xs font-bold disabled:opacity-50 ${PINK_GLOW_BTN}`}
                >
                  Send
                </button>
              </form>
            </div>
          )}

          {/* SCREEN 4: CREATOR STUDIO */}
          {screen === 'studio' && (
            <div className={`${GLASS_CARD} rounded-2xl p-5 space-y-4`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-[#071D49]">Creator Studio</h2>
                  <p className="text-xs text-[#071D49]/65">
                    Real-time metrics calculated directly from your recorded Discovery activity.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setScreen('editor')}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold ${NAVY_GLOW_BTN}`}
                >
                  Open Video Editor
                </button>
              </div>

              {!userId ? (
                <div className="rounded-xl bg-white/75 border border-[#071D49]/10 p-4 text-xs text-[#071D49]/75 flex items-center justify-between">
                  <span>Sign in to view your real Creator Studio statistics.</span>
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className={`px-3.5 py-1.5 rounded-full font-bold ${NAVY_GLOW_BTN}`}
                  >
                    Sign In
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-white/80 border border-[#071D49]/12 p-3.5">
                    <p className="text-[11px] font-semibold text-[#071D49]/60">Published Posts</p>
                    <p className="mt-1 text-xl font-extrabold text-[#071D49]">{myPosts.length}</p>
                  </div>
                  <div className="rounded-xl bg-white/80 border border-[#071D49]/12 p-3.5">
                    <p className="text-[11px] font-semibold text-[#071D49]/60">Followers</p>
                    <p className="mt-1 text-xl font-extrabold text-[#071D49]">
                      {myFollowersCount}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/80 border border-[#071D49]/12 p-3.5">
                    <p className="text-[11px] font-semibold text-[#071D49]/60">Likes Received</p>
                    <p className="mt-1 text-xl font-extrabold text-[#ED5B91]">
                      {myTotalLikesReceived}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/80 border border-[#071D49]/12 p-3.5">
                    <p className="text-[11px] font-semibold text-[#071D49]/60">Verified Earnings</p>
                    <p className="mt-1 text-xl font-extrabold text-[#071D49]">$0.00</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setScreen('editor')}
                  className={`${GLASS_PILL} p-3 rounded-xl text-xs font-bold`}
                >
                  🎬 Video Editor
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('ai')}
                  className={`${GLASS_PILL} p-3 rounded-xl text-xs font-bold`}
                >
                  🤖 Discovery AI
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('monetisation')}
                  className={`${GLASS_PILL} p-3 rounded-xl text-xs font-bold`}
                >
                  💎 Monetisation
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('wallet')}
                  className={`${GLASS_PILL} p-3 rounded-xl text-xs font-bold`}
                >
                  👛 Creator Wallet
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 5: VIDEO EDITOR */}
          {screen === 'editor' && (
            <div className={`${GLASS_CARD} rounded-2xl p-5 space-y-4`}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-[#071D49]">Video Editor</h2>
                  <p className="text-xs text-[#071D49]/65">
                    Publish hosted video posts to Discovery while full timeline tools are built.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#ED5B91]/15 text-[#ED5B91] text-[11px] font-bold">
                  Phase 6 Suite Planned
                </span>
              </div>

              <div className="rounded-xl border border-dashed border-[#071D49]/25 bg-white/65 p-6 text-center space-y-2">
                <p className="text-sm font-bold text-[#071D49]">
                  Timeline Trimming, Overlays & Export Pipeline
                </p>
                <p className="text-xs text-[#071D49]/65 max-w-md mx-auto">
                  Multi-track trimming, text overlays, filters, and licensed audio mixing will be enabled once Supabase Storage media buckets are configured in Phase 4–6.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPostType('video');
                    if (!userId) setShowAuthModal(true);
                    else setShowComposer(true);
                  }}
                  className={`mt-2 px-4 py-2 rounded-full text-xs font-bold ${NAVY_GLOW_BTN}`}
                >
                  Publish Video Post via URL
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 6: MONETISATION */}
          {screen === 'monetisation' && (
            <div className={`${GLASS_CARD} rounded-2xl p-5 space-y-4`}>
              <div className="rounded-2xl bg-gradient-to-r from-[#071D49] to-[#ED5B91] text-white p-5">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold uppercase">
                  Roadmap & Eligibility
                </span>
                <h2 className="mt-2 text-lg font-extrabold">Turn Your Creativity Into Income</h2>
                <p className="mt-1 text-xs text-white/90">
                  Planned creator revenue programs below are in pre-launch preparation. No payouts or earnings are active until verified payment systems and eligibility rules launch.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    title: 'Advertising Revenue',
                    desc: 'Earn from eligible views once creator threshold requirements open.',
                  },
                  {
                    title: 'Virtual Gifts',
                    desc: 'Receive supporter appreciation during live sessions and posts.',
                  },
                  {
                    title: 'Subscriptions',
                    desc: 'Offer recurring member-only content and community perks.',
                  },
                  {
                    title: 'Brand Partnerships',
                    desc: 'Connect transparently with verified businesses and sponsors.',
                  },
                  {
                    title: 'Digital Products',
                    desc: 'Sell courses, guides, templates, and creative assets.',
                  },
                  {
                    title: 'Live Streaming',
                    desc: 'Host interactive real-time broadcasts for your audience.',
                  },
                ].map((method) => (
                  <div
                    key={method.title}
                    className="rounded-xl border border-[#071D49]/12 p-4 bg-white/75"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-[#071D49]">{method.title}</p>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#071D49]/10 text-[#071D49]">
                        Planned
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#071D49]/70">{method.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SCREEN 7: CREATOR WALLET */}
          {screen === 'wallet' && (
            <div className={`${GLASS_CARD} rounded-2xl p-5 space-y-4`}>
              <div className="rounded-2xl bg-gradient-to-r from-[#071D49] to-[#133475] text-white p-5">
                <p className="text-xs text-white/80">Verified Available Balance</p>
                <p className="mt-1 text-3xl font-extrabold">$0.00</p>
                <p className="mt-2 text-[11px] text-white/75">
                  Withdrawals remain disabled until verified payout providers and creator eligibility are active.
                </p>
              </div>

              <div className="rounded-xl border border-[#071D49]/12 bg-white/75 p-6 text-center space-y-1">
                <p className="text-sm font-bold text-[#071D49]">No earnings yet.</p>
                <p className="text-xs text-[#071D49]/65">
                  Verified transactions and payout records will appear here once monetisation goes live.
                </p>
              </div>
            </div>
          )}

          {/* SCREEN 8: SETTINGS */}
          {screen === 'settings' && (
            <div className={`${GLASS_CARD} rounded-2xl p-5 space-y-5`}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-[#071D49]">Settings</h2>
                  <p className="text-xs text-[#071D49]/65">
                    Manage your real Discovery profile and account preferences.
                  </p>
                </div>
                {userId && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="px-3.5 py-1.5 rounded-full border border-[#ED5B91] text-[#ED5B91] bg-white/80 text-xs font-bold"
                  >
                    Sign Out
                  </button>
                )}
              </div>

              {settingsSavedBanner && (
                <div className="rounded-xl bg-white/90 border border-[#ED5B91] px-4 py-2.5 text-xs font-semibold text-[#071D49]">
                  {settingsSavedBanner}
                </div>
              )}

              {!userId ? (
                <div className="rounded-xl bg-white/75 border border-[#071D49]/10 p-5 text-center space-y-2">
                  <p className="text-sm font-bold text-[#071D49]">Not signed in</p>
                  <p className="text-xs text-[#071D49]/65">
                    Sign in to edit your profile name, @handle, and bio.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className={`px-4 py-2 rounded-full text-xs font-bold ${NAVY_GLOW_BTN}`}
                  >
                    Sign In / Create Account
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveSettings} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-[#071D49] mb-1">
                      Account Email
                    </label>
                    <input
                      type="text"
                      disabled
                      value={userEmail || ''}
                      className="w-full rounded-xl bg-white/60 border border-[#071D49]/12 px-3.5 py-2 text-xs text-[#071D49]/60"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#071D49] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={editFullName}
                      onChange={(e) => setEditFullName(e.target.value)}
                      placeholder="Your real name"
                      className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#071D49] mb-1">
                      Handle (@username)
                    </label>
                    <input
                      type="text"
                      value={editHandle}
                      onChange={(e) => setEditHandle(e.target.value)}
                      placeholder="yourhandle"
                      className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#071D49] mb-1">Bio</label>
                    <textarea
                      rows={3}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      placeholder="Tell the Discovery community who you are..."
                      className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
                    />
                  </div>

                  <button
                    type="submit"
                    className={`px-5 py-2.5 rounded-full text-xs font-bold ${NAVY_GLOW_BTN}`}
                  >
                    Save Profile Settings
                  </button>
                </form>
              )}
            </div>
          )}

          {/* INBOX / MESSAGES SCREEN */}
          {screen === 'inbox' && (
            <div className={`${GLASS_CARD} rounded-2xl p-5 space-y-4`}>
              <h2 className="text-lg font-extrabold text-[#071D49]">Messages</h2>
              {!userId ? (
                <p className="text-xs text-[#071D49]/65">Sign in to send and view messages.</p>
              ) : (
                <>
                  <form
                    onSubmit={handleSendMessage}
                    className="space-y-2.5 border-b border-[#071D49]/10 pb-4"
                  >
                    <input
                      type="text"
                      value={msgRecipientHandle}
                      onChange={(e) => setMsgRecipientHandle(e.target.value)}
                      placeholder="Recipient @handle"
                      className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-xs text-[#071D49]"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={msgBody}
                        onChange={(e) => setMsgBody(e.target.value)}
                        placeholder="Write a direct message..."
                        className="flex-1 rounded-full bg-white/85 border border-[#071D49]/15 px-4 py-2 text-xs text-[#071D49]"
                      />
                      <button
                        type="submit"
                        className={`px-4 py-2 rounded-full text-xs font-bold ${NAVY_GLOW_BTN}`}
                      >
                        Send
                      </button>
                    </div>
                  </form>

                  {messages.length === 0 ? (
                    <p className="text-xs text-[#071D49]/65 py-4 text-center">No messages yet.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {messages.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-xl bg-white/80 border border-[#071D49]/10 p-3 text-xs space-y-1"
                        >
                          <div className="flex justify-between text-[11px] text-[#071D49]/60">
                            <span className="font-bold text-[#071D49]">
                              To @{m.recipient_handle}
                            </span>
                            <span>{formatTimeAgo(m.created_at)}</span>
                          </div>
                          <p className="text-[#071D49]/85">{m.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* NOTIFICATIONS SCREEN */}
          {screen === 'notifications' && (
            <div className={`${GLASS_CARD} rounded-2xl p-6 text-center space-y-2`}>
              <h2 className="text-lg font-extrabold text-[#071D49]">Notifications</h2>
              <p className="text-xs text-[#071D49]/65">
                Your notifications will appear here as likes, comments, follows, and community updates occur.
              </p>
            </div>
          )}

          {/* USER PROFILE SCREEN */}
          {screen === 'profile' && (
            <div className={`${GLASS_CARD} rounded-2xl p-5 space-y-4`}>
              {!userId ? (
                <div className="text-center py-6 space-y-2">
                  <p className="text-sm font-bold text-[#071D49]">Sign in to view your profile</p>
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className={`px-4 py-2 rounded-full text-xs font-bold ${NAVY_GLOW_BTN}`}
                  >
                    Sign In
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                      <div className="h-14 w-14 rounded-full bg-[#071D49] text-white text-base font-extrabold flex items-center justify-center border-2 border-[#ED5B91]">
                        {getInitials(currentUserProfile?.full_name, currentUserProfile?.handle)}
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-[#071D49]">
                          {currentUserProfile?.full_name || 'Discovery Member'}
                        </h2>
                        <p className="text-xs text-[#071D49]/60">
                          {currentUserProfile?.handle
                            ? `@${currentUserProfile.handle}`
                            : userEmail}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setScreen('settings')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${GLASS_PILL}`}
                    >
                      Edit Profile
                    </button>
                  </div>

                  {currentUserProfile?.bio && (
                    <p className="text-xs text-[#071D49]/80">{currentUserProfile.bio}</p>
                  )}

                  <div className="flex items-center gap-6 pt-2 border-t border-[#071D49]/10 text-xs">
                    <div>
                      <span className="font-extrabold text-[#071D49]">{myPosts.length}</span>{' '}
                      <span className="text-[#071D49]/60">Posts</span>
                    </div>
                    <div>
                      <span className="font-extrabold text-[#071D49]">{myFollowersCount}</span>{' '}
                      <span className="text-[#071D49]/60">Followers</span>
                    </div>
                    <div>
                      <span className="font-extrabold text-[#071D49]">{myFollowingCount}</span>{' '}
                      <span className="text-[#071D49]/60">Following</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {/* TRANSPARENT GLASS MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/75 backdrop-blur-xl border-t border-[#071D49]/12 shadow-[0_-6px_24px_rgba(7,29,73,0.08)] px-2 py-1.5">
        <div className="flex items-center justify-around">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-bold ${
              screen === 'home' ? 'text-[#ED5B91]' : 'text-[#071D49]/65'
            }`}
          >
            <span>🏠</span>
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => setScreen('discover')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-bold ${
              screen === 'discover' ? 'text-[#ED5B91]' : 'text-[#071D49]/65'
            }`}
          >
            <span>🧭</span>
            <span>Discover</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!userId) setShowAuthModal(true);
              else setShowComposer(true);
            }}
            aria-label="Create Post"
            className={`-mt-5 h-12 w-12 rounded-full text-2xl font-bold flex items-center justify-center border-4 border-white/85 ${PINK_GLOW_BTN}`}
          >
            +
          </button>

          <button
            type="button"
            onClick={() => setScreen('studio')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-bold ${
              screen === 'studio' ? 'text-[#ED5B91]' : 'text-[#071D49]/65'
            }`}
          >
            <span>📊</span>
            <span>Studio</span>
          </button>

          <button
            type="button"
            onClick={() => setScreen('settings')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-bold ${
              screen === 'settings' || screen === 'profile'
                ? 'text-[#ED5B91]'
                : 'text-[#071D49]/65'
            }`}
          >
            <span>⚙️</span>
            <span>Settings</span>
          </button>
        </div>
      </nav>

      {/* AUTH MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-[#071D49]/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`${GLASS_CARD} bg-white/90 rounded-2xl max-w-sm w-full p-5 space-y-4`}>
            <div className="flex items-center justify-between">
              <DiscoveryLogo compact />
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="text-[#071D49]/60 hover:text-[#071D49] text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex rounded-full bg-white/75 border border-[#071D49]/12 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className={`flex-1 py-1.5 rounded-full ${
                  authMode === 'signin' ? NAVY_GLOW_BTN : 'text-[#071D49]/70'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className={`flex-1 py-1.5 rounded-full ${
                  authMode === 'signup' ? NAVY_GLOW_BTN : 'text-[#071D49]/70'
                }`}
              >
                Join Discovery
              </button>
            </div>

            {authError && (
              <p className="text-xs text-[#ED5B91] bg-[#ED5B91]/10 p-2.5 rounded-xl">
                {authError}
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
                    placeholder="Full Name"
                    className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
                  />
                  <input
                    type="text"
                    required
                    value={authHandle}
                    onChange={(e) => setAuthHandle(e.target.value)}
                    placeholder="Handle (e.g. yourname)"
                    className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
                  />
                </>
              )}

              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email address"
                className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />

              <button
                type="submit"
                disabled={authLoading}
                className={`w-full py-2.5 rounded-full text-xs font-bold disabled:opacity-50 ${NAVY_GLOW_BTN}`}
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE POST MODAL */}
      {showComposer && (
        <div className="fixed inset-0 z-50 bg-[#071D49]/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`${GLASS_CARD} bg-white/90 rounded-2xl max-w-md w-full p-5 space-y-4`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#071D49]">Create Discovery Post</h3>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="text-[#071D49]/60 hover:text-[#071D49] text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-3">
              <div className="flex gap-2">
                {(['text', 'photo', 'video'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPostType(t)}
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                      postType === t ? NAVY_GLOW_BTN : GLASS_PILL
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="Headline / Title (optional)"
                className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />

              <textarea
                rows={4}
                required
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                placeholder="What would you like to share with Discovery?"
                className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />

              {(postType === 'photo' || postType === 'video') && (
                <input
                  type="url"
                  value={postMediaUrl}
                  onChange={(e) => setPostMediaUrl(e.target.value)}
                  placeholder={`Direct ${postType} URL (https://...)`}
                  className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-xs text-[#071D49]"
                />
              )}

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={postTag}
                  onChange={(e) => setPostTag(e.target.value)}
                  placeholder="Topic tag (e.g. Technology)"
                  className="rounded-xl bg-white/85 border border-[#071D49]/15 px-3 py-2 text-xs text-[#071D49]"
                />
                <select
                  value={postCommunityId}
                  onChange={(e) => setPostCommunityId(e.target.value)}
                  className="rounded-xl bg-white/85 border border-[#071D49]/15 px-3 py-2 text-xs text-[#071D49]"
                >
                  <option value="">Public Feed (No Community)</option>
                  {communities.map((c) => (
                    <option key={c.id} value={c.id}>
                      Community: {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submittingPost}
                className={`w-full py-2.5 rounded-full text-xs font-bold disabled:opacity-50 ${PINK_GLOW_BTN}`}
              >
                {submittingPost ? 'Publishing...' : 'Publish Post'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE COMMUNITY MODAL */}
      {showCommunityModal && (
        <div className="fixed inset-0 z-50 bg-[#071D49]/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`${GLASS_CARD} bg-white/90 rounded-2xl max-w-md w-full p-5 space-y-4`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#071D49]">Create a Community</h3>
              <button
                type="button"
                onClick={() => setShowCommunityModal(false)}
                className="text-[#071D49]/60 hover:text-[#071D49] text-sm font-bold"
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
                className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />

              <select
                value={commCategory}
                onChange={(e) => setCommCategory(e.target.value)}
                className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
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
                placeholder="What is this community about?"
                className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />

              <textarea
                rows={2}
                value={commRules}
                onChange={(e) => setCommRules(e.target.value)}
                placeholder="Community guidelines / rules (optional)"
                className="w-full rounded-xl bg-white/85 border border-[#071D49]/15 px-3.5 py-2 text-xs text-[#071D49]"
              />

              <button
                type="submit"
                className={`w-full py-2.5 rounded-full text-xs font-bold ${NAVY_GLOW_BTN}`}
              >
                Launch Community
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
