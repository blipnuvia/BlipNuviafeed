'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Search } from 'lucide-react';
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
      <div className="flex flex-col leading-none">
        <span className="discovery-cursive text-[31px] font-normal tracking-normal text-white drop-shadow-[0_2px_10px_rgba(237,91,145,0.22)]">
          Discovery
        </span>
        <span className="-mt-0.5 text-[10.5px] font-semibold tracking-wide text-[#FF1493]/85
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
  const [showSearchBar, setShowSearchBar] = useState(false);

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

  // Composer & Story Modal
  const [showComposer, setShowComposer] = useState(false);
  const [composerMode, setComposerMode] = useState<'post' | 'story'>('post');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postTag, setPostTag] = useState('Community');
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

  // Comments & Post Menu
  const [openCommentsPostId, setOpenCommentsPostId] = useState<number | null>(null);
  const [openMenuPostId, setOpenMenuPostId] = useState<number | null>(null);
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

  async function handleCreateContent(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId) {
      setShowAuthModal(true);
      return;
    }

    setSubmittingPost(true);
    try {
      if (composerMode === 'story') {
        const caption = postBody.trim() || postTitle.trim();
        if (!caption && !postMediaUrl.trim()) return;
        const { error } = await supabase.from('stories').insert({
          author_id: userId,
          caption: caption || 'Story update',
          media_url: postMediaUrl.trim() || null,
        });
        if (error) throw error;
      } else {
        const text = postBody.trim();
        if (!text && !postTitle.trim() && !postMediaUrl.trim()) return;
        const commId = postCommunityId ? Number(postCommunityId) : null;
        const { error } = await supabase.from('posts').insert({
          user_id: userId,
          author_id: userId,
          tag: postTag.trim() || 'Community',
          title: postTitle.trim() || null,
          body: text,
          content: text,
          type: postMediaUrl.trim() ? postType : 'text',
          media_url: postMediaUrl.trim() || null,
          community_id: commId,
        });
        if (error) throw error;
      }

      setPostTitle('');
      setPostBody('');
      setPostMediaUrl('');
      setPostCommunityId('');
      setShowComposer(false);
      await loadAllData(userId);
    } catch (err: unknown) {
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
  const handleMobileNavigation = (
    target: 'home' | 'friends' | 'create' | 'inbox' | 'profile'
  ) => {
    if (target === 'home') {
      setScreen('home');
      return;
    }

    if (target === 'friends') {
      setScreen('home');
      setHomeTab('Following');
      return;
    }

        if (target === 'create') {
      setScreen('home');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (target === 'inbox') {
      setScreen('inbox');
      return;
    }

    if (target === 'profile') {
      setScreen('profile');
    }
  };
  return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(255,20,147,0.16),transparent_42%),radial-gradient(circle_at_top_left,rgba(139,44,255,0.14),transparent_45%),#000000] text-white pb-24 md:pb-10">
      {/* DARK NEON TOP HEADER */}
      <header className="sticky top-0 z-30 bg-[#000000]/85 backdrop-blur-xl border-b border-white/10 shadow-[0_4px_24px_rgba(255,20,147,0.12)]">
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
                          className="hidden sm:flex h-9 w-9 rounded-full bg-[#111111] backdrop-blur-md border border-white/15 items-center justify-center text-sm text-white hover:border-[#FF1493]/60"
            >
              🔍
            </button>

            <button
              type="button"
              onClick={() => setScreen('ai')}
              className={`h-10 px-3.5 rounded-full text-xs font-bold flex flex-col items-center justify-center leading-none transition ${
                screen === 'ai'
                                  ? 'bg-gradient-to-r from-[#FF1493] to-[#8B2CFF] text-white shadow-[0_4px_16px_rgba(255,20,147,0.45)]'
                : 'bg-[#111111] backdrop-blur-md border border-white/15 text-white hover:border-[#FF1493]/60'
              }`
            >
              <span>✨</span>
              <span className="mt-0.5 text-[10px]">AI</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('studio')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition ${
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
                                className="h-10 w-10 rounded-full bg-gradient-to-r from-[#FF1493] to-[#8B2CFF] text-white text-xs font-extrabold flex items-center justify-center shadow-[0_0_16px_rgba(255,20,147,0.4)]"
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
                                className="h-10 px-3.5 rounded-full bg-gradient-to-r from-[#FF1493] to-[#8B2CFF] text-white text-[11px] font-bold flex items-center justify-center shadow-[0_0_16px_rgba(255,20,147,0.4)]"
              >
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Optional Search Bar */}
        {(showSearchBar || screen !== 'home') && (
          <div className="max-w-4xl mx-auto px-4 pb-3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Discovery posts, people, or communities..."
                                className="w-full rounded-full bg-[#111111] backdrop-blur-md border border-white/15 pl-9 pr-4 py-2 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#FF1493]"
              />
                                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50">
                <Search size={18} strokeWidth={2} />
              </span>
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
        <main className="md:col-span-9 space-y-5">
          {/* SCREEN 1: HOME */}
          {screen === 'home' && (
            <>
                        {/* DISCOVERY FEED TABS */}
          <div className="sticky top-0 z-30 bg-[#000000]/90 backdrop-blur-xl border-b border-white/10">
            <div className="flex items-center justify-center gap-5 sm:gap-8 overflow-x-auto scrollbar-hide px-3">
              {(['Following', 'For You', 'Explore', 'Communities'] as HomeTab[]).map((tab) => {
                const active = homeTab === tab;

                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setHomeTab(tab);
                      if (tab !== 'Communities' && typeof setSelectedCommunityId === 'function') {
                        setSelectedCommunityId(null);
                      }
                    }}
                    className={`relative shrink-0 py-4 text-sm font-bold transition-colors ${
                      active
                        ? 'text-white'
                        : 'text-white/50 hover:text-white/80'
                    }`}
                  >
                    {tab}

                    {active && (
                      <span className="absolute bottom-0 left-0 w-full h-[3px] rounded-full bg-gradient-to-r from-[#FF1493] to-[#8B2CFF]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
                })}
              </div>

              {/* Stories Row: Dashed Pink "Create" + Real User Stories Only */}
              <section className="pb-3 border-b border-[#071D49]/10">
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
                    <div className="h-16 w-16 rounded-full border-2 border-dashed border-[#ED5B91] bg-white/75 backdrop-blur-md flex items-center justify-center text-[#ED5B91] text-2xl font-bold shadow-[0_0_16px_rgba(237,91,145,0.2)]">
                      +
                    </div>
                    <span className="text-xs font-semibold text-[#071D49]">Create</span>
                  </button>

                  {stories.length === 0 ? (
                    <div className="self-center text-xs text-[#071D49]/60 py-2">
                      No stories yet. Tap Create to share a real story.
                    </div>
                  ) : (
                    stories.map((story) => {
                      const author = profileMap[story.author_id];
                      return (
                        <div
                          key={story.id}
                          className="flex flex-col items-center gap-1.5 flex-shrink-0 max-w-[74px]"
                        >
                          <div className="h-16 w-16 rounded-full p-[2.5px] bg-gradient-to-tr from-[#ED5B91] to-[#F9A8D4] shadow-[0_4px_14px_rgba(237,91,145,0.28)]">
                            <div className="h-full w-full rounded-full bg-white flex items-center justify-center overflow-hidden text-sm font-extrabold text-[#071D49]">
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
                          <span className="text-xs font-semibold text-[#071D49] truncate w-full text-center">
                            {author?.full_name || author?.handle || 'Member'}
                          </span>
                        </div>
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
                        Join communities or start a new one.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!userId) setShowAuthModal(true);
                        else setShowCommunityModal(true);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#ED5B91] text-white text-xs font-bold shadow-[0_4px_14px_rgba(237,91,145,0.35)]"
                    >
                      + New Community
                    </button>
                  </div>

                  {communities.length === 0 ? (
                    <p className="text-xs text-[#071D49]/60 py-1">
                      No communities yet. Create the first community on Discovery.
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
                                onClick={() =>
                                  setSelectedCommunityId(isSelected ? null : comm.id)
                                }
                                className="text-left"
                              >
                                <p className="text-sm font-bold text-[#071D49]">{comm.name}</p>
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

              {/* Frosted Glass Feed Cards */}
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
                <div className="space-y-5">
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
                    const bodyText = post.body || post.content || '';
                    const subtitleContext = postCommunity?.name || post.tag || 'Discovery';

                    return (
                      <article
                        key={post.id}
                        className="bg-white/75 backdrop-blur-xl border border-[#071D49]/10 rounded-3xl p-4 shadow-[0_8px_28px_rgba(7,29,73,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-3.5 relative"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded-full bg-[#071D49] text-white text-sm font-extrabold flex items-center justify-center flex-shrink-0 border border-[#ED5B91]/40">
                              {getInitials(author?.full_name, author?.handle)}
                            </div>
                            <div>
                              <div className="flex items-center gap-1">
                                <span className="text-[15px] font-extrabold text-[#071D49]">
                                  {author?.full_name || 'Discovery Member'}
                                </span>
                              </div>
                              <p className="text-xs text-[#071D49]/60">
                                {formatTimeAgo(post.created_at)} · {subtitleContext}
                              </p>
                            </div>
                          </div>

                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMenuPostId(openMenuPostId === post.id ? null : post.id)
                              }
                              aria-label="More options"
                              className="h-8 w-8 rounded-full hover:bg-white flex items-center justify-center text-[#071D49] font-extrabold tracking-widest"
                            >
                              •••
                            </button>

                            {openMenuPostId === post.id && (
                              <div className="absolute right-0 mt-1 w-40 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#071D49]/12 shadow-lg py-1.5 z-20 text-xs font-semibold text-[#071D49]">
                                <button
                                  type="button"
                                  onClick={() => handleToggleSave(post.id)}
                                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50"
                                >
                                  {isSaved ? 'Remove Saved' : 'Save Post'}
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

                        {post.title && (
                          <h3 className="text-base font-bold text-[#071D49]">{post.title}</h3>
                        )}
                        {bodyText && (
                          <p className="text-[15px] text-[#071D49] whitespace-pre-line leading-snug">
                            {bodyText}
                          </p>
                        )}

                        {post.media_url && (
                          <div className="rounded-2xl overflow-hidden bg-white/60 border border-[#071D49]/10">
                            {post.type === 'video' ? (
                              <video
                                src={post.media_url}
                                controls
                                className="w-full max-h-[420px] object-cover"
                              />
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={post.media_url}
                                alt={post.title || 'Discovery post'}
                                className="w-full max-h-[420px] object-cover"
                              />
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
                            className={isSaved ? 'text-[#ED5B91]' : 'hover:text-[#071D49]'}
                          >
                            {isSaved ? 'Saved' : 'Save'}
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
                                      className="rounded-2xl bg-white/85 border border-[#071D49]/8 px-3.5 py-2 text-xs"
                                    >
                                      <span className="font-extrabold text-[#071D49] mr-1.5">
                                        {cAuthor?.full_name || cAuthor?.handle || 'Member'}:
                                      </span>
                                      <span className="text-[#071D49]/85">{c.body}</span>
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
                                placeholder="Add a comment..."
                                className="flex-1 rounded-full bg-white/90 border border-[#071D49]/12 px-3.5 py-2 text-xs text-[#071D49] focus:outline-none focus:border-[#ED5B91]"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddComment(post.id)}
                                className="px-3.5 py-2 rounded-full bg-[#071D49] text-white text-xs font-bold"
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
              <div className="rounded-3xl bg-white/75 backdrop-blur-xl border border-[#071D49]/12 p-5 flex items-center justify-between gap-4 shadow-[0_8px_24px_rgba(7,29,73,0.05)]">
                <div className="space-y-1.5">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FCECF3] text-[#ED5B91] text-[10px] font-extrabold uppercase">
                    Discovery AI
                  </span>
                  <h2 className="text-lg font-extrabold text-[#071D49]">Ask, Create, Explore</h2>
                  <p className="text-xs text-[#071D49]/65 max-w-md">
                    Get content ideas, script help, and clear answers with Discovery AI.
                  </p>
                  <button
                    type="button"
                    onClick={() => setScreen('ai')}
                    className="mt-1 px-4 py-2 rounded-full bg-[#ED5B91] text-white text-xs font-bold shadow-[0_4px_14px_rgba(237,91,145,0.35)]"
                  >
                    Chat Now
                  </button>
                </div>
                <DiscoveryAIRobot size="lg" />
              </div>

              <section className="space-y-3">
                <h3 className="text-base font-extrabold text-[#071D49]">Explore Topics</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    'Technology',
                    'Lifestyle',
                    'Education',
                    'Creativity',
                    'Business',
                    'Communities',
                  ].map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        if (topic === 'Communities') setHomeTab('Communities');
                        else {
                          setSearchQuery(topic);
                          setHomeTab('For You');
                        }
                        setScreen('home');
                      }}
                      className="text-left p-4 rounded-2xl bg-white/75 backdrop-blur-md border border-[#071D49]/10 hover:border-[#ED5B91] transition"
                    >
                      <p className="text-sm font-bold text-[#071D49]">{topic}</p>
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
                  <div className="rounded-2xl bg-white/75 backdrop-blur-md border border-[#071D49]/10 p-4 text-xs text-[#071D49]/60">
                    No communities yet.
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
                          className="rounded-2xl bg-white/75 backdrop-blur-md border border-[#071D49]/10 p-4 flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-sm font-bold text-[#071D49]">{comm.name}</p>
                            <p className="text-xs text-[#071D49]/60">
                              {comm.category} · {count} {count === 1 ? 'member' : 'members'}
                            </p>
                          </div>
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
            </div>
          )}

          {/* SCREEN 3: DISCOVERY AI */}
          {screen === 'ai' && (
            <div className="bg-white/75 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <div className="flex items-center gap-3.5 border-b border-[#071D49]/10 pb-4">
                <DiscoveryAIRobot size="md" />
                <div>
                  <h2 className="text-base font-extrabold text-[#071D49]">Discovery AI</h2>
                  <p className="text-xs text-[#071D49]/65">
                    Ask for post ideas, writing help, scripts, or topic explanations.
                  </p>
                </div>
              </div>

              {aiMessages.length === 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    'Give me post ideas for my Discovery account',
                    'Draft a short video script about a new topic',
                    'Help me write a community welcome post',
                    'Explain a topic simply for creators',
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleAskAI(prompt)}
                      className="text-left p-3 rounded-2xl bg-white/85 border border-[#071D49]/10 text-xs font-semibold text-[#071D49] hover:border-[#ED5B91]"
                    >
                      ✨ {prompt}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-3 max-h-[360px] overflow-y-auto">
                {aiMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-[#071D49] text-white'
                          : 'bg-white/90 border border-[#071D49]/10 text-[#071D49]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <p className="text-xs text-[#071D49]/60 animate-pulse">Thinking...</p>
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
                  placeholder="Type a message..."
                  className="flex-1 rounded-full bg-white/90 border border-[#071D49]/12 px-4 py-2.5 text-sm text-[#071D49] focus:outline-none focus:border-[#ED5B91]"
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
            <div className="bg-white/75 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-[#071D49]">Creator Studio</h2>
                  <p className="text-xs text-[#071D49]/60">
                    Counts reflect only actual database records for your account.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setScreen('editor')}
                  className="px-3.5 py-2 rounded-full bg-[#071D49] text-white text-xs font-bold"
                >
                  Video Editor
                </button>
              </div>

              {!userId ? (
                <div className="rounded-2xl bg-white/80 p-4 text-xs text-[#071D49] flex items-center justify-between">
                  <span>Sign in to see your real studio counts.</span>
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className="px-3.5 py-1.5 rounded-full bg-[#071D49] text-white font-bold"
                  >
                    Sign In
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-2xl bg-white/85 p-3.5 border border-[#071D49]/8">
                    <p className="text-[11px] text-[#071D49]/60 font-semibold">Posts</p>
                    <p className="mt-1 text-xl font-extrabold text-[#071D49]">{myPosts.length}</p>
                  </div>
                  <div className="rounded-2xl bg-white/85 p-3.5 border border-[#071D49]/8">
                    <p className="text-[11px] text-[#071D49]/60 font-semibold">Followers</p>
                    <p className="mt-1 text-xl font-extrabold text-[#071D49]">
                      {myFollowersCount}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/85 p-3.5 border border-[#071D49]/8">
                    <p className="text-[11px] text-[#071D49]/60 font-semibold">Likes</p>
                    <p className="mt-1 text-xl font-extrabold text-[#ED5B91]">
                      {myTotalLikesReceived}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/85 p-3.5 border border-[#071D49]/8">
                    <p className="text-[11px] text-[#071D49]/60 font-semibold">Wallet</p>
                    <p className="mt-1 text-xl font-extrabold text-[#071D49]">$0.00</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setScreen('monetisation')}
                  className="p-3 rounded-2xl bg-white/85 border border-[#071D49]/10 text-xs font-bold text-[#071D49]"
                >
                  💎 Monetisation
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('wallet')}
                  className="p-3 rounded-2xl bg-white/85 border border-[#071D49]/10 text-xs font-bold text-[#071D49]"
                >
                  👛 Creator Wallet
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('settings')}
                  className="p-3 rounded-2xl bg-white/85 border border-[#071D49]/10 text-xs font-bold text-[#071D49]"
                >
                  ⚙️ Settings
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 5: VIDEO EDITOR */}
          {screen === 'editor' && (
            <div className="bg-white/75 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <h2 className="text-lg font-extrabold text-[#071D49]">Video Editor</h2>
              <p className="text-xs text-[#071D49]/65">
                Full timeline trimming, overlays, and export tools are scheduled for Phase 6. For now, you can publish a video post with a media URL.
              </p>
              <button
                type="button"
                onClick={() => {
                  setComposerMode('post');
                  setPostType('video');
                  if (!userId) setShowAuthModal(true);
                  else setShowComposer(true);
                }}
                className="px-4 py-2 rounded-full bg-[#ED5B91] text-white text-xs font-bold"
              >
                Publish Video Post
              </button>
            </div>
          )}

          {/* SCREEN 6: MONETISATION */}
          {screen === 'monetisation' && (
            <div className="bg-white/75 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <h2 className="text-lg font-extrabold text-[#071D49]">Monetisation</h2>
              <p className="text-xs text-[#071D49]/65">
                Planned creator programmes (ad revenue, virtual gifts, subscriptions, brand partnerships, digital products, and live streaming) are not active for payouts yet.
              </p>
            </div>
          )}

          {/* SCREEN 7: CREATOR WALLET */}
          {screen === 'wallet' && (
            <div className="bg-white/75 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-3">
              <h2 className="text-lg font-extrabold text-[#071D49]">Creator Wallet</h2>
              <p className="text-2xl font-extrabold text-[#071D49]">$0.00</p>
              <p className="text-xs text-[#071D49]/60">No earnings yet.</p>
            </div>
          )}

          {/* SCREEN 8: SETTINGS */}
          {screen === 'settings' && (
            <div className="bg-white/75 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#071D49]">Settings</h2>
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
                  <input
                    type="text"
                    disabled
                    value={userEmail || ''}
                    className="w-full rounded-2xl bg-white/60 px-3.5 py-2 text-xs text-[#071D49]/60"
                  />
                  <input
                    type="text"
                    value={editFullName}
                    onChange={(e) => setEditFullName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-2xl border border-[#071D49]/15 bg-white/90 px-3.5 py-2 text-sm text-[#071D49]"
                  />
                  <input
                    type="text"
                    value={editHandle}
                    onChange={(e) => setEditHandle(e.target.value)}
                    placeholder="Handle"
                    className="w-full rounded-2xl border border-[#071D49]/15 bg-white/90 px-3.5 py-2 text-sm text-[#071D49]"
                  />
                  <textarea
                    rows={3}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Bio"
                    className="w-full rounded-2xl border border-[#071D49]/15 bg-white/90 px-3.5 py-2 text-sm text-[#071D49]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#071D49] text-white text-xs font-bold"
                  >
                    Save Changes
                  </button>
                </form>
              )}
            </div>
          )}

          {/* INBOX SCREEN */}
          {screen === 'inbox' && (
            <div className="bg-white/75 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              <h2 className="text-lg font-extrabold text-[#071D49]">Inbox</h2>
              {!userId ? (
                <p className="text-xs text-[#071D49]/60">Sign in to view and send messages.</p>
              ) : (
                <>
                  <form onSubmit={handleSendMessage} className="space-y-2">
                    <input
                      type="text"
                      value={msgRecipientHandle}
                      onChange={(e) => setMsgRecipientHandle(e.target.value)}
                      placeholder="Recipient @handle"
                      className="w-full rounded-2xl border border-[#071D49]/15 bg-white/90 px-3.5 py-2 text-xs text-[#071D49]"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={msgBody}
                        onChange={(e) => setMsgBody(e.target.value)}
                        placeholder="Write a message..."
                        className="flex-1 rounded-full bg-white/90 border border-[#071D49]/15 px-4 py-2 text-xs text-[#071D49]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-full bg-[#071D49] text-white text-xs font-bold"
                      >
                        Send
                      </button>
                    </div>
                  </form>

                  {messages.length === 0 ? (
                    <p className="text-xs text-[#071D49]/60 text-center py-4">No messages yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {messages.map((m) => (
                        <div key={m.id} className="rounded-2xl bg-white/85 border border-[#071D49]/8 p-3 text-xs">
                          <div className="flex justify-between text-[11px] text-[#071D49]/60 mb-1">
                            <span className="font-bold text-[#071D49]">@{m.recipient_handle}</span>
                            <span>{formatTimeAgo(m.created_at)}</span>
                          </div>
                          <p className="text-[#071D49]">{m.body}</p>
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
            <div className="bg-white/75 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-6 text-center space-y-1.5">
              <h2 className="text-lg font-extrabold text-[#071D49]">Notifications</h2>
              <p className="text-xs text-[#071D49]/60">Your notifications will appear here.</p>
            </div>
          )}

          {/* PROFILE SCREEN */}
          {screen === 'profile' && (
            <div className="bg-white/75 backdrop-blur-xl border border-[#071D49]/12 rounded-3xl p-5 space-y-4">
              {!userId ? (
                <div className="text-center py-4 space-y-2">
                  <p className="text-sm font-bold text-[#071D49]">Sign in to view your profile</p>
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
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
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
                      className="px-3.5 py-1.5 rounded-full bg-[#FCECF3] text-[#ED5B91] text-xs font-bold"
                    >
                      Settings
                    </button>
                  </div>

                  {currentUserProfile?.bio && (
                    <p className="text-xs text-[#071D49]/80">{currentUserProfile.bio}</p>
                  )}

                  <div className="flex gap-6 pt-2 border-t border-[#071D49]/8 text-xs">
                    <span>
                      <strong className="text-[#071D49]">{myPosts.length}</strong> Posts
                    </span>
                    <span>
                      <strong className="text-[#071D49]">{myFollowersCount}</strong> Followers
                    </span>
                    <span>
                      <strong className="text-[#071D49]">{myFollowingCount}</strong> Following
                    </span>
                  </div>
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {/* TRANSPARENT GLASS MOBILE BOTTOM BAR: Home | Discover | + | Inbox | Profile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/75 backdrop-blur-xl border-t border-[#071D49]/10 shadow-[0_-6px_24px_rgba(7,29,73,0.06)] px-2 py-1.5">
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
              if (!userId) {
                setShowAuthModal(true);
                return;
              }
              setComposerMode('post');
              setShowComposer(true);
            }}
            aria-label="Create"
            className="-mt-5 h-13 w-13 rounded-full bg-gradient-to-br from-[#F472B6] to-[#ED5B91] text-white text-2xl font-bold shadow-[0_6px_20px_rgba(237,91,145,0.45)] flex items-center justify-center border-4 border-white/85"
          >
            +
          </button>

          <button
            type="button"
            onClick={() => setScreen('inbox')}
            className={`relative flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-bold ${
              screen === 'inbox' ? 'text-[#ED5B91]' : 'text-[#071D49]/65'
            }`}
          >
            <span>💬</span>
            <span>Inbox</span>
            {unreadInboxCount > 0 && (
              <span className="absolute top-0 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#ED5B91] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadInboxCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setScreen('profile')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-bold ${
              screen === 'profile' ? 'text-[#ED5B91]' : 'text-[#071D49]/65'
            }`}
          >
            <span>👤</span>
            <span>Profile</span>
          </button>
        </div>
      </nav>

      {/* AUTH MODAL */}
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
                onClick={() => setAuthMode('signin')}
                className={`flex-1 py-1.5 rounded-full ${
                  authMode === 'signin' ? 'bg-[#071D49] text-white' : 'text-[#071D49]/70'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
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

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'signup' && (
                <>
                  <input
                    type="text"
                    required
                    value={authFullName}
                    onChange={(e) => setAuthFullName(e.target.value)}
                    placeholder="Full Name"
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
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-full bg-[#071D49] text-white text-xs font-bold disabled:opacity-50"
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

      {/* CREATE POST / STORY MODAL */}
      {showComposer && (
        <div className="fixed inset-0 z-50 bg-[#071D49]/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-md w-full p-5 shadow-xl space-y-4">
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

            <form onSubmit={handleCreateContent} className="space-y-3">
              {composerMode === 'post' && (
                <div className="flex gap-2">
                  {(['text', 'photo', 'video'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setPostType(t)}
                      className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                        postType === t
                          ? 'bg-[#ED5B91] text-white'
                          : 'bg-slate-100 text-[#071D49]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}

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
                rows={4}
                required={!postMediaUrl.trim()}
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                placeholder={
                  composerMode === 'story'
                    ? 'Write a story caption...'
                    : 'What is on your mind?'
                }
                className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-sm text-[#071D49]"
              />

              <input
                type="url"
                value={postMediaUrl}
                onChange={(e) => setPostMediaUrl(e.target.value)}
                placeholder="Image or video URL (https://...)"
                className="w-full rounded-2xl border border-[#071D49]/15 px-3.5 py-2 text-xs text-[#071D49]"
              />

              {composerMode === 'post' && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={postTag}
                    onChange={(e) => setPostTag(e.target.value)}
                    placeholder="Tag (e.g. Community)"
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

              <button
                type="submit"
                disabled={submittingPost}
                className="w-full py-2.5 rounded-full bg-[#ED5B91] text-white text-xs font-bold disabled:opacity-50"
              >
                {submittingPost ? 'Publishing...' : 'Publish'}
              </button>
            </form>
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
        {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[#000000]/95 backdrop-blur-xl border-t border-white/10 px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-around">
          {/* HOME */}
          <button
            type="button"
            onClick={() => handleMobileNavigation('home')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              screen === 'home' && homeTab !== 'Following'
                ? 'text-white'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            <span className="text-xl">⌂</span>
            <span className="text-[10px] font-medium">Home</span>
          </button>

          {/* FRIENDS */}
          <button
            type="button"
            onClick={() => handleMobileNavigation('friends')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              screen === 'home' && homeTab === 'Following'
                ? 'text-white'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            <span className="text-xl">♧</span>
            <span className="text-[10px]">Friends</span>
          </button>

          {/* CREATE */}
          <button
            type="button"
            aria-label="Create"
            onClick={() => handleMobileNavigation('create')}
            className="flex items-center justify-center w-12 h-9 rounded-xl bg-gradient-to-r from-[#FF1493] to-[#8B2CFF] shadow-lg shadow-[#FF1493]/20"
          >
            <span className="text-2xl font-bold text-white">+</span>
          </button>

          {/* INBOX */}
          <button
            type="button"
            onClick={() => handleMobileNavigation('inbox')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              screen === 'inbox' ? 'text-white' : 'text-white/50 hover:text-white/80'
            }`}
          >
            <span className="text-xl">✉</span>
            <span className="text-[10px]">Inbox</span>
          </button>

          {/* PROFILE */}
          <button
            type="button"
            onClick={() => handleMobileNavigation('profile')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              screen === 'profile' ? 'text-white' : 'text-white/50 hover:text-white/80'
            }`}
          >
            <span className="text-xl">●</span>
            <span className="text-[10px]">Profile</span>
          </button>
        </div>
      </nav>

    </div>
  );
}
