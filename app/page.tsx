                                                                                                                                                                                                                                                                                                                                                'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

type PostType = 'video' | 'photo' | 'text';
type NavTab = 'home' | 'discover' | 'inbox' | 'profile';
type ScreenOverlay = 'none' | 'ai' | 'studio' | 'wallet' | 'settings';
type FeedSubTab = 'For You' | 'Following' | 'Explore';
type ProfileTab = 'Posts' | 'Saved';
type SettingKey = 'Account' | 'Privacy & Security' | 'Notifications';

interface PostItem {
  id: number | string;
  created_at?: string;
  type: PostType;
  content: string;
  media_url?: string | null;
  author_id?: string | null;
  author: string;
  handle: string;
  likes: number;
  commentsCount: number;
}

interface StoryItem {
  id: number | string;
  caption: string;
  media_url?: string | null;
  created_at: string;
}

interface CommentItem {
  id: number | string;
  post_id: number | string;
  body: string;
  created_at: string;
}

interface DirectMessageItem {
  id: number | string;
  recipient_handle: string;
  body: string;
  created_at: string;
}

interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const GLASS_CARD =
  'bg-white/[0.12] backdrop-blur-2xl border border-white/25 shadow-[0_10px_34px_rgba(8,5,24,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]';
const GLASS_PILL =
  'bg-white/[0.13] hover:bg-white/[0.2] backdrop-blur-xl border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]';
const NEON_PINK_BTN =
  'bg-gradient-to-r from-[#FF1E7A] via-[#ED5B91] to-[#C92D70] text-white border border-white/35 shadow-[0_6px_24px_rgba(237,91,145,0.55),inset_0_1px_1px_rgba(255,255,255,0.55)]';

function DiscoveryMark() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-12 w-12 rounded-[16px] p-[1.5px] bg-gradient-to-br from-[#FF2A85] via-[#B833FF] to-[#38BDF8] shadow-[0_0_22px_rgba(255,30,122,0.55),0_0_32px_rgba(124,58,237,0.35)] shrink-0">
        <div className="h-full w-full rounded-[14.5px] bg-[#140a26]/95 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(255,42,133,0.28),transparent_65%)]" />
          <svg
            viewBox="0 0 64 64"
            className="relative z-10 h-9 w-9 overflow-visible"
            role="img"
            aria-label="Discovery futuristic ribbon logo"
          >
            <defs>
              <linearGradient id="discRibbonMain" x1="12%" y1="8%" x2="92%" y2="88%">
                <stop offset="0%" stopColor="#FF2E88" />
                <stop offset="52%" stopColor="#E11D8A" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
              <linearGradient id="discWhiteFold" x1="15%" y1="100%" x2="75%" y2="55%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="70%" stopColor="#F5F3FF" />
                <stop offset="100%" stopColor="#E9D5FF" />
              </linearGradient>
              <filter id="discNeonGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.1" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <path
              d="M17 11.5C17 8.4 20.4 6.5 23 8.1L51.5 25.8C56.8 29.1 56.8 36.9 51.5 40.2L29.5 53.9C25.2 56.6 19.8 53.4 20.1 48.3L20.6 39.5L36.8 32L21.2 24.5L21 15.5C20.9 13.8 19.2 12.6 17 11.5Z"
              fill="url(#discRibbonMain)"
              filter="url(#discNeonGlow)"
            />

            <path
              d="M13.5 44.5C12.2 50.8 17.5 56.4 23.9 55.2C27.4 54.5 29.8 51.6 29.9 48.1L30 42.5L13.5 44.5Z"
              fill="url(#discWhiteFold)"
            />

            <path
              d="M27.5 23.2L40.8 32L27.5 40.8V23.2Z"
              fill="#0B0518"
              stroke="#FF5CA8"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <h1 className="text-[19px] font-black tracking-[-0.03em] leading-none bg-gradient-to-r from-white via-white to-pink-200 bg-clip-text text-transparent">
            Discovery
          </h1>
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF2E88] shadow-[0_0_8px_#FF2E88]" />
        </div>
        <p className="text-[11px] text-white/80 font-medium tracking-[0.02em] mt-1 truncate">
          Discover · Connect · Belong
        </p>
      </div>
    </div>
  );
}

export default function DiscoveryLaunchPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [accountName, setAccountName] = useState('');
  const [accountHandle, setAccountHandle] = useState('');
  const [accountBio, setAccountBio] = useState('');

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  const [navTab, setNavTab] = useState<NavTab>('home');
  const [overlay, setOverlay] = useState<ScreenOverlay>('none');
  const [feedSubTab, setFeedSubTab] = useState<FeedSubTab>('For You');
  const [profileTab, setProfileTab] = useState<ProfileTab>('Posts');

  const [posts, setPosts] = useState<PostItem[]>([]);
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [messages, setMessages] = useState<DirectMessageItem[]>([]);
  const [followingAuthorIds, setFollowingAuthorIds] = useState<Record<string, boolean>>({});
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [followingCount, setFollowingCount] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);

  const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);
  const [aiInput, setAiInput] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [activeCommentPost, setActiveCommentPost] = useState<PostItem | null>(null);
  const [postComments, setPostComments] = useState<CommentItem[]>([]);
  const [commentDraft, setCommentDraft] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);

  const [recipientHandle, setRecipientHandle] = useState('');
  const [messageDraft, setMessageDraft] = useState('');
  const [messageBusy, setMessageBusy] = useState(false);
  const [messageStatus, setMessageStatus] = useState<string | null>(null);

  const [storyOpen, setStoryOpen] = useState(false);
  const [storyCaption, setStoryCaption] = useState('');
  const [storyMediaUrl, setStoryMediaUrl] = useState('');
  const [storyBusy, setStoryBusy] = useState(false);

  const [activeSetting, setActiveSetting] = useState<SettingKey | null>('Account');
  const [privateAccount, setPrivateAccount] = useState(false);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newType, setNewType] = useState<PostType>('photo');
  const [newContent, setNewContent] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [posting, setPosting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadAllLiveData = async (currentUserId: string | null) => {
    if (!supabase) {
      setLoadingPosts(false);
      setDbError('Supabase environment variables are missing.');
      return;
    }

    setLoadingPosts(true);
    setDbError(null);

    const profileMap: Record<string, { name: string; handle: string }> = {};
    const { data: profileRows } = await supabase
      .from('profiles')
      .select('id, full_name, username, handle');
    if (Array.isArray(profileRows)) {
      for (const p of profileRows as any[]) {
        if (p.id) {
          const rawH = p.handle || p.username || '';
          profileMap[p.id] = {
            name: p.full_name || rawH || 'Member',
            handle: rawH ? (rawH.startsWith('@') ? rawH : `@${rawH}`) : '@member',
          };
        }
      }
    }

    const { data: postRows, error: postsErr } = await supabase
      .from('posts')
      .select('id, created_at, type, content, media_url, author_id')
      .order('created_at', { ascending: false });

    if (postsErr) {
      setDbError(postsErr.message);
      setLoadingPosts(false);
      return;
    }

    const likeCounts: Record<string, number> = {};
    const userLikedMap: Record<string, boolean> = {};
    const { data: likeRows } = await supabase.from('post_likes').select('post_id, user_id');
    if (Array.isArray(likeRows)) {
      for (const row of likeRows as any[]) {
        if (row.post_id != null) {
          const k = String(row.post_id);
          likeCounts[k] = (likeCounts[k] || 0) + 1;
          if (currentUserId && row.user_id === currentUserId) {
            userLikedMap[k] = true;
          }
        }
      }
    }

    const commentCounts: Record<string, number> = {};
    const { data: commentRows } = await supabase.from('comments').select('post_id');
    if (Array.isArray(commentRows)) {
      for (const row of commentRows as any[]) {
        if (row.post_id != null) {
          const k = String(row.post_id);
          commentCounts[k] = (commentCounts[k] || 0) + 1;
        }
      }
    }

    const { data: storyRows } = await supabase
      .from('stories')
      .select('id, caption, media_url, created_at')
      .order('created_at', { ascending: false });
    setStories(Array.isArray(storyRows) ? (storyRows as StoryItem[]) : []);

    if (currentUserId) {
      const savedMap: Record<string, boolean> = {};
      const { data: savedRows } = await supabase
        .from('saved_posts')
        .select('post_id')
        .eq('user_id', currentUserId);
      if (Array.isArray(savedRows)) {
        for (const s of savedRows as any[]) {
          if (s.post_id != null) savedMap[String(s.post_id)] = true;
        }
      }
      setSavedIds(savedMap);

      const { data: followingRows } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', currentUserId);
      const followMap: Record<string, boolean> = {};
      if (Array.isArray(followingRows)) {
        for (const f of followingRows as any[]) {
          if (f.following_id) followMap[f.following_id] = true;
        }
      }
      setFollowingAuthorIds(followMap);
      setFollowingCount(Object.keys(followMap).length);

      const { count: followersTotal } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', currentUserId);
      setFollowersCount(typeof followersTotal === 'number' ? followersTotal : 0);

      const { data: msgRows } = await supabase
        .from('messages')
        .select('id, recipient_handle, body, created_at')
        .eq('sender_id', currentUserId)
        .order('created_at', { ascending: false });
      setMessages(Array.isArray(msgRows) ? (msgRows as DirectMessageItem[]) : []);
    } else {
      setSavedIds({});
      setFollowingAuthorIds({});
      setFollowingCount(0);
      setFollowersCount(0);
      setMessages([]);
    }

    const mapped: PostItem[] = (postRows || []).map((row: any) => {
      const authorProfile = row.author_id ? profileMap[row.author_id] : null;
      return {
        id: row.id,
        created_at: row.created_at,
        type: (['video', 'photo', 'text'].includes(row.type) ? row.type : 'photo') as PostType,
        content: row.content || '',
        media_url: row.media_url || null,
        author_id: row.author_id || null,
        author: authorProfile?.name || 'Member',
        handle: authorProfile?.handle || '@member',
        likes: likeCounts[String(row.id)] || 0,
        commentsCount: commentCounts[String(row.id)] || 0,
      };
    });

    setPosts(mapped);
    setLikedIds(userLikedMap);
    setLoadingPosts(false);
  };

  const loadProfileForUser = async (uid: string, email?: string | null) => {
    if (!supabase) return;
    const { data } = await supabase
      .from('profiles')
      .select('full_name, username, handle, bio')
      .eq('id', uid)
      .maybeSingle();

    if (data) {
      const displayName = (data as any).full_name || email?.split('@')[0] || '';
      const rawHandle = (data as any).handle || (data as any).username || email?.split('@')[0] || '';
      setAccountName(displayName);
      setAccountHandle(rawHandle ? (rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`) : '');
      setAccountBio((data as any).bio || '');
    } else if (email) {
      const base = email.split('@')[0];
      setAccountName(base);
      setAccountHandle(`@${base}`);
    }
  };

  useEffect(() => {
    if (!supabase) {
      setLoadingPosts(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user || null;
      setUserId(sessionUser?.id || null);
      setUserEmail(sessionUser?.email || null);
      if (sessionUser) {
        loadProfileForUser(sessionUser.id, sessionUser.email);
      }
      loadAllLiveData(sessionUser?.id || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user || null;
      setUserId(sessionUser?.id || null);
      setUserEmail(sessionUser?.email || null);
      if (sessionUser) {
        loadProfileForUser(sessionUser.id, sessionUser.email);
      } else {
        setAccountName('');
        setAccountHandle('');
        setAccountBio('');
      }
      loadAllLiveData(sessionUser?.id || null);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleAskLiveAi = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = aiInput.trim();
    if (!prompt || aiBusy) return;

    const userMsg: AiMessage = { id: `u-${Date.now()}`, role: 'user', text: prompt };
    setAiMessages((prev) => [...prev, userMsg]);
    setAiInput('');
    setAiBusy(true);
    setAiError(null);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'AI request failed.');
      }
      setAiMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: data.reply },
      ]);
    } catch (err: any) {
      setAiError(err?.message || 'Unable to reach Discovery AI.');
    } finally {
      setAiBusy(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setAuthMsg('Supabase is not configured.');
      return;
    }
    setAuthBusy(true);
    setAuthMsg(null);

    try {
      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (error) throw error;
        if (data.user) {
          const baseHandle = authEmail.trim().split('@')[0] || 'member';
          await supabase.from('profiles').upsert({
            id: data.user.id,
            full_name: baseHandle,
            handle: `@${baseHandle}`,
          });
        }
        setAuthMsg('Account created. Check your email if confirmation is enabled.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (error) throw error;
        setAuthEmail('');
        setAuthPassword('');
        setAuthOpen(false);
      }
    } catch (err: any) {
      setAuthMsg(err.message || 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSettingsMsg('Signed out.');
  };

  const handleSaveAccount = async () => {
    if (!supabase || !userId) {
      setAuthOpen(true);
      return;
    }
    const cleanHandle = accountHandle.startsWith('@') ? accountHandle : `@${accountHandle}`;
    setAccountHandle(cleanHandle);

    const { error } = await supabase.from('profiles').upsert({
      id: userId,
      full_name: accountName.trim(),
      handle: cleanHandle.trim(),
      bio: accountBio.trim(),
    });
    if (error) {
      setSettingsMsg(error.message);
      return;
    }
    setSettingsMsg('Profile saved.');
    loadAllLiveData(userId);
    setTimeout(() => setSettingsMsg(null), 2500);
  };

  const toggleFollowAuthor = async (authorId?: string | null) => {
    if (!authorId || authorId === userId) return;
    if (!supabase || !userId) {
      setAuthOpen(true);
      return;
    }
    const isFollowing = !!followingAuthorIds[authorId];
    if (isFollowing) {
      await supabase
        .from('follows')
        .delete()
        .eq('follower_id', userId)
        .eq('following_id', authorId);
      setFollowingAuthorIds((prev) => {
        const next = { ...prev };
        delete next[authorId];
        return next;
      });
      setFollowingCount((c) => Math.max(0, c - 1));
    } else {
      await supabase.from('follows').insert([{ follower_id: userId, following_id: authorId }]);
      setFollowingAuthorIds((prev) => ({ ...prev, [authorId]: true }));
      setFollowingCount((c) => c + 1);
    }
  };

  const toggleLike = async (post: PostItem) => {
    if (!supabase || !userId) {
      setAuthOpen(true);
      return;
    }
    const key = String(post.id);
    const wasLiked = !!likedIds[key];
    const nextLiked = !wasLiked;

    setLikedIds((prev) => ({ ...prev, [key]: nextLiked }));
    setPosts((prev) =>
      prev.map((p) =>
        String(p.id) === key ? { ...p, likes: Math.max(0, p.likes + (nextLiked ? 1 : -1)) } : p
      )
    );

    if (typeof post.id === 'number') {
      if (nextLiked) {
        await supabase.from('post_likes').insert([{ post_id: post.id, user_id: userId }]);
      } else {
        await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', post.id)
          .eq('user_id', userId);
      }
    }
  };

  const toggleSave = async (post: PostItem) => {
    if (!supabase || !userId) {
      setAuthOpen(true);
      return;
    }
    const key = String(post.id);
    const nextSaved = !savedIds[key];
    setSavedIds((prev) => ({ ...prev, [key]: nextSaved }));

    if (typeof post.id === 'number') {
      if (nextSaved) {
        await supabase.from('saved_posts').insert([{ post_id: post.id, user_id: userId }]);
      } else {
        await supabase
          .from('saved_posts')
          .delete()
          .eq('post_id', post.id)
          .eq('user_id', userId);
      }
    }
  };

  const openCommentsModal = async (post: PostItem) => {
    setActiveCommentPost(post);
    setCommentDraft('');
    setPostComments([]);
    if (supabase && typeof post.id === 'number') {
      const { data } = await supabase
        .from('comments')
        .select('id, post_id, body, created_at')
        .eq('post_id', post.id)
        .order('created_at', { ascending: true });
      if (Array.isArray(data)) {
        setPostComments(data as CommentItem[]);
      }
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommentPost || !commentDraft.trim()) return;
    if (!userId || !supabase) {
      setAuthOpen(true);
      return;
    }

    setCommentBusy(true);
    const bodyText = commentDraft.trim();
    const { data, error } = await supabase
      .from('comments')
      .insert([
        {
          post_id: activeCommentPost.id,
          author_id: userId,
          body: bodyText,
        },
      ])
      .select('id, post_id, body, created_at')
      .single();

    if (!error && data) {
      setPostComments((prev) => [...prev, data as CommentItem]);
      setPosts((prev) =>
        prev.map((p) =>
          String(p.id) === String(activeCommentPost.id)
            ? { ...p, commentsCount: p.commentsCount + 1 }
            : p
        )
      );
      setCommentDraft('');
    }
    setCommentBusy(false);
  };

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    if (!supabase || !userId) {
      setCreateOpen(false);
      setAuthOpen(true);
      return;
    }

    setPosting(true);
    setFeedback(null);

    const payload = {
      type: newType,
      content: newContent.trim(),
      media_url: newType === 'text' ? null : newMediaUrl.trim() || null,
      author_id: userId,
    };

    try {
      const { error } = await supabase.from('posts').insert([payload]);
      if (error) throw new Error(error.message);

      setNewContent('');
      setNewMediaUrl('');
      setCreateOpen(false);
      await loadAllLiveData(userId);
    } catch (err: any) {
      setFeedback(err.message || 'Failed to publish.');
    } finally {
      setPosting(false);
    }
  };

  const handlePublishStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyCaption.trim()) return;
    if (!supabase || !userId) {
      setStoryOpen(false);
      setAuthOpen(true);
      return;
    }

    setStoryBusy(true);
    const { error } = await supabase.from('stories').insert([
      {
        author_id: userId,
        caption: storyCaption.trim(),
        media_url: storyMediaUrl.trim() || null,
      },
    ]);
    setStoryBusy(false);

    if (!error) {
      setStoryCaption('');
      setStoryMediaUrl('');
      setStoryOpen(false);
      await loadAllLiveData(userId);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientHandle.trim() || !messageDraft.trim()) return;
    if (!supabase || !userId) {
      setAuthOpen(true);
      return;
    }

    setMessageBusy(true);
    setMessageStatus(null);
    const cleanRecipient = recipientHandle.trim().startsWith('@')
      ? recipientHandle.trim()
      : `@${recipientHandle.trim()}`;

    const { data, error } = await supabase
      .from('messages')
      .insert([
        {
          sender_id: userId,
          recipient_handle: cleanRecipient,
          body: messageDraft.trim(),
        },
      ])
      .select('id, recipient_handle, body, created_at')
      .single();

    setMessageBusy(false);
    if (error) {
      setMessageStatus(error.message);
      return;
    }
    if (data) {
      setMessages((prev) => [data as DirectMessageItem, ...prev]);
      setMessageDraft('');
    }
  };

  const totalLiveLikes = useMemo(
    () => posts.reduce((sum, p) => sum + p.likes, 0),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    let base = posts;
    if (feedSubTab === 'Following') {
      base = base.filter((p) => p.author_id && !!followingAuthorIds[p.author_id]);
    }
    if (!searchText.trim()) return base;
    const q = searchText.toLowerCase();
    return base.filter(
      (p) =>
        p.content.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q)
    );
  }, [posts, feedSubTab, followingAuthorIds, searchText]);

  const discoverResults = useMemo(() => {
    if (!searchText.trim()) return posts;
    const q = searchText.toLowerCase();
    return posts.filter(
      (p) =>
        p.content.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q)
    );
  }, [posts, searchText]);

  const myProfilePosts = useMemo(() => {
    if (profileTab === 'Saved') {
      return posts.filter((p) => !!savedIds[String(p.id)]);
    }
    return userId ? posts.filter((p) => p.author_id === userId) : [];
  }, [posts, profileTab, savedIds, userId]);

  return (
    <div className="min-h-screen relative overflow-x-hidden text-white pb-28 bg-[#120b24]">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-24 -left-16 h-96 w-96 rounded-full bg-[#9b2c9b]/45 blur-[110px]" />
        <div className="absolute top-1/4 -right-20 h-96 w-96 rounded-full bg-[#3b2896]/55 blur-[120px]" />
        <div className="absolute bottom-16 left-1/4 h-96 w-96 rounded-full bg-[#c92d70]/35 blur-[115px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a0f33]/55 via-[#140c29]/45 to-[#0d071c]/80" />
      </div>

      <div className="relative z-10 max-w-md mx-auto min-h-screen">
        {overlay !== 'none' ? (
          <div className="px-4 pt-4 space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setOverlay(overlay === 'wallet' ? 'studio' : 'none')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${GLASS_PILL}`}
              >
                ← Back
              </button>

              <h1 className="text-base font-extrabold tracking-tight capitalize">
                {overlay === 'ai'
                  ? 'Discovery AI'
                  : overlay === 'studio'
                  ? 'Creator Studio'
                  : overlay}
              </h1>

              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${GLASS_PILL}`}
              >
                {userId ? 'Account' : 'Sign In'}
              </button>
            </div>

            {overlay === 'ai' && (
              <div className="space-y-3">
                <div className={`rounded-[28px] p-4 space-y-3 min-h-[280px] max-h-[60vh] overflow-y-auto ${GLASS_CARD}`}>
                  {aiMessages.length === 0 ? (
                    <p className="text-xs text-white/75 text-center py-12">
                      Ask Discovery AI anything—your prompt is sent live to the AI model.
                    </p>
                  ) : (
                    aiMessages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex flex-col max-w-[85%] ${
                          m.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                        }`}
                      >
                        <div
                          className={`px-3.5 py-2.5 rounded-2xl text-xs whitespace-pre-line leading-relaxed ${
                            m.role === 'user'
                              ? NEON_PINK_BTN
                              : 'bg-white/[0.14] border border-white/20 text-white'
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    ))
                  )}
                  {aiBusy && (
                    <p className="text-xs text-pink-200 animate-pulse">Discovery AI is thinking...</p>
                  )}
                </div>

                {aiError && <p className="text-xs font-bold text-pink-300 px-1">{aiError}</p>}

                <form
                  onSubmit={handleAskLiveAi}
                  className={`flex items-center gap-2 p-2 rounded-full ${GLASS_CARD}`}
                >
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Ask Discovery AI..."
                    className="flex-1 bg-transparent px-3 py-1.5 text-xs text-white placeholder:text-white/55 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={aiBusy}
                    className={`h-9 w-9 rounded-full flex items-center justify-center font-bold disabled:opacity-50 ${NEON_PINK_BTN}`}
                  >
                    ➤
                  </button>
                </form>
              </div>
            )}

            {overlay === 'studio' && (
              <div className="space-y-4">
                <div className={`rounded-[28px] p-4 space-y-3 ${GLASS_CARD}`}>
                  <div>
                    <p className="font-extrabold text-base">
                      {accountName || userEmail || 'Sign in to view studio'}
                    </p>
                    <p className="text-xs text-white/70">{accountHandle || '@guest'}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2.5 rounded-2xl bg-white/[0.08] border border-white/15">
                      <p className="font-extrabold">{totalLiveLikes}</p>
                      <p className="text-[10px] text-white/65">Likes</p>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-white/[0.08] border border-white/15">
                      <p className="font-extrabold">{followersCount}</p>
                      <p className="text-[10px] text-white/65">Followers</p>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-white/[0.08] border border-white/15">
                      <p className="font-extrabold">{myProfilePosts.length}</p>
                      <p className="text-[10px] text-white/65">Posts</p>
                    </div>
                  </div>
                </div>

                <div className={`rounded-[28px] p-4 flex items-center justify-between ${NEON_PINK_BTN}`}>
                  <div>
                    <p className="text-xs font-semibold text-white/90">Settled Balance</p>
                    <p className="text-2xl font-extrabold">₦0.00</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOverlay('wallet')}
                    className="px-4 py-2 rounded-full bg-white text-[#C92D70] text-xs font-extrabold shadow"
                  >
                    Wallet →
                  </button>
                </div>
              </div>
            )}

            {overlay === 'wallet' && (
              <div className={`rounded-[28px] p-4 space-y-2 ${NEON_PINK_BTN}`}>
                <p className="text-xs font-semibold text-white/90">Wallet Balance</p>
                <p className="text-2xl font-extrabold">₦0.00</p>
                <p className="text-[11px] text-white/85">No payouts recorded yet.</p>
              </div>
            )}

            {overlay === 'settings' && (
              <div className="space-y-3">
                <div className={`rounded-[28px] p-4 space-y-2 ${GLASS_CARD}`}>
                  {(
                    [
                      { key: 'Account', sub: accountHandle || 'Not signed in' },
                      { key: 'Privacy & Security', sub: privateAccount ? 'Private' : 'Public' },
                      { key: 'Notifications', sub: pushAlerts ? 'Enabled' : 'Muted' },
                    ] as { key: SettingKey; sub: string }[]
                  ).map((item) => {
                    const isSelected = activeSetting === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setActiveSetting(isSelected ? null : item.key)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-left transition ${
                          isSelected ? 'bg-white/[0.16] border border-white/30' : 'hover:bg-white/[0.08]'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold">{item.key}</p>
                          <p className="text-[11px] text-white/65">{item.sub}</p>
                        </div>
                        <span className="text-xs text-pink-200 font-bold">
                          {isSelected ? '▼' : '>'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeSetting === 'Account' && (
                  <div className={`rounded-[24px] p-4 space-y-2.5 ${GLASS_CARD}`}>
                    <p className="text-xs font-extrabold text-pink-200">Account Details</p>
                    <input
                      type="text"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder="Display name"
                      className="w-full rounded-xl bg-white/[0.1] border border-white/25 px-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <input
                      type="text"
                      value={accountHandle}
                      onChange={(e) => setAccountHandle(e.target.value)}
                      placeholder="@handle"
                      className="w-full rounded-xl bg-white/[0.1] border border-white/25 px-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <input
                      type="text"
                      value={accountBio}
                      onChange={(e) => setAccountBio(e.target.value)}
                      placeholder="Bio"
                      className="w-full rounded-xl bg-white/[0.1] border border-white/25 px-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={handleSaveAccount}
                        className={`px-4 py-2 rounded-xl text-xs font-bold ${NEON_PINK_BTN}`}
                      >
                        Save Profile
                      </button>
                      {userId ? (
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className={`px-3 py-2 rounded-xl text-xs font-bold ${GLASS_PILL}`}
                        >
                          Sign Out
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAuthOpen(true)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold ${GLASS_PILL}`}
                        >
                          Sign In
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {activeSetting === 'Privacy & Security' && (
                  <div className={`rounded-[24px] p-4 flex items-center justify-between ${GLASS_CARD}`}>
                    <span className="text-xs font-bold">Private Profile</span>
                    <button
                      type="button"
                      onClick={() => setPrivateAccount((v) => !v)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                        privateAccount ? NEON_PINK_BTN : GLASS_PILL
                      }`}
                    >
                      {privateAccount ? 'On' : 'Off'}
                    </button>
                  </div>
                )}

                {activeSetting === 'Notifications' && (
                  <div className={`rounded-[24px] p-4 flex items-center justify-between ${GLASS_CARD}`}>
                    <span className="text-xs font-bold">Notifications</span>
                    <button
                      type="button"
                      onClick={() => setPushAlerts((v) => !v)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                        pushAlerts ? NEON_PINK_BTN : GLASS_PILL
                      }`}
                    >
                      {pushAlerts ? 'On' : 'Off'}
                    </button>
                  </div>
                )}

                {settingsMsg && <p className="text-xs font-bold text-pink-200 px-1">{settingsMsg}</p>}
              </div>
            )}
          </div>
        ) : (
          <>
            {navTab === 'home' && (
              <div className="px-4 pt-4 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <DiscoveryMark />

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setOverlay('ai')}
                      className={`px-2.5 py-1.5 rounded-full text-xs font-bold ${GLASS_PILL}`}
                    >
                      ✨ AI
                    </button>
                    <button
                      type="button"
                      onClick={() => setOverlay('studio')}
                      className={`px-2.5 py-1.5 rounded-full text-xs font-bold ${GLASS_PILL}`}
                    >
                      Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => (userId ? setNavTab('profile') : setAuthOpen(true))}
                      className={`px-2.5 py-1.5 rounded-full text-xs font-bold ${GLASS_PILL}`}
                    >
                      {userId ? 'Profile' : 'Sign In'}
                    </button>
                  </div>
                </div>

                <div className={`flex items-center gap-2 px-4 py-2.5 rounded-full ${GLASS_CARD}`}>
                  <span className="text-sm">🔍</span>
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search Discovery posts or @handles..."
                    className="w-full bg-transparent text-xs text-white focus:outline-none placeholder:text-white/60"
                  />
                  {(searchText || searchOpen) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchText('');
                        setSearchOpen(false);
                      }}
                      className="text-xs font-bold text-white/75"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {(['For You', 'Following', 'Explore'] as FeedSubTab[]).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setFeedSubTab(tab);
                        if (tab === 'Explore') setNavTab('discover');
                      }}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 transition ${
                        feedSubTab === tab ? NEON_PINK_BTN : GLASS_PILL
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-0.5">
                  <button
                    type="button"
                    onClick={() => (userId ? setStoryOpen(true) : setAuthOpen(true))}
                    className="flex flex-col items-center gap-1 shrink-0"
                  >
                    <div className="h-14 w-14 rounded-full bg-white/[0.1] border border-dashed border-white/50 flex items-center justify-center text-2xl text-[#FF4D94] font-light">
                      +
                    </div>
                    <span className="text-[11px] font-semibold text-white/90">Add Story</span>
                  </button>

                  {stories.map((st) => (
                    <div key={st.id} className="flex flex-col items-center gap-1 shrink-0 max-w-[68px]">
                      <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#FF1E7A] via-[#ED5B91] to-[#C92D70]">
                        {st.media_url ? (
                          <img
                            src={st.media_url}
                            alt={st.caption}
                            className="h-[52px] w-[52px] rounded-full object-cover border-2 border-[#160d2b]"
                          />
                        ) : (
                          <div className="h-[52px] w-[52px] rounded-full bg-[#1a1030] flex items-center justify-center text-xs font-bold">
                            ★
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] font-semibold text-white/90 truncate w-full text-center">
                        {st.caption}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  {loadingPosts ? (
                    <div className={`rounded-[30px] p-5 text-center text-xs text-white/75 ${GLASS_CARD}`}>
                      Loading posts...
                    </div>
                  ) : dbError ? (
                    <div className={`rounded-[30px] p-5 text-center text-xs text-pink-200 ${GLASS_CARD}`}>
                      {dbError}
                    </div>
                  ) : filteredPosts.length === 0 ? (
                    <div className={`rounded-[30px] p-6 text-center space-y-2 ${GLASS_CARD}`}>
                      <p className="text-sm font-bold">
                        {searchText.trim() ? 'No matching posts found' : 'No posts yet'}
                      </p>
                      {!searchText.trim() && (
                        <button
                          type="button"
                          onClick={() => (userId ? setCreateOpen(true) : setAuthOpen(true))}
                          className={`px-4 py-2 rounded-full text-xs font-bold ${NEON_PINK_BTN}`}
                        >
                          {userId ? 'Create First Post' : 'Sign In to Post'}
                        </button>
                      )}
                    </div>
                  ) : (
                    filteredPosts.map((post) => {
                      const liked = !!likedIds[String(post.id)];
                      const saved = !!savedIds[String(post.id)];
                      const canFollow = !!post.author_id && post.author_id !== userId;
                      const isFollowing = !!(post.author_id && followingAuthorIds[post.author_id]);

                      return (
                        <article
                          key={post.id}
                          className={`rounded-[30px] p-4 space-y-3 ${GLASS_CARD}`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-bold text-sm">{post.author}</p>
                              <p className="text-[11px] text-white/65">{post.handle}</p>
                            </div>
                            {canFollow ? (
                              <button
                                type="button"
                                onClick={() => toggleFollowAuthor(post.author_id)}
                                className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                                  isFollowing ? GLASS_PILL : NEON_PINK_BTN
                                }`}
                              >
                                {isFollowing ? 'Following' : 'Follow'}
                              </button>
                            ) : (
                              <span className="text-[11px] text-white/60 uppercase">{post.type}</span>
                            )}
                          </div>

                          <p className="text-sm whitespace-pre-line leading-snug text-white/95">
                            {post.content}
                          </p>

                          {post.media_url && (
                            <div className="relative rounded-2xl overflow-hidden aspect-[4/4.2] border border-white/20">
                              <img
                                src={post.media_url}
                                alt={post.content}
                                className="h-full w-full object-cover"
                              />
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-0.5 px-1 text-xs font-bold text-white/90">
                            <div className="flex items-center gap-4">
                              <button
                                type="button"
                                onClick={() => toggleLike(post)}
                                className={liked ? 'text-[#FF4D94]' : 'text-white/90'}
                              >
                                {liked ? '♥' : '♡'} {post.likes}
                              </button>
                              <button
                                type="button"
                                onClick={() => openCommentsModal(post)}
                                className="text-white/90"
                              >
                                💬 {post.commentsCount}
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleSave(post)}
                              className={saved ? 'text-[#FF4D94]' : 'text-white/90'}
                            >
                              {saved ? 'Saved' : 'Save'}
                            </button>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {navTab === 'discover' && (
              <div className="px-4 pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <DiscoveryMark />
                  <button
                    type="button"
                    onClick={() => setOverlay('ai')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${NEON_PINK_BTN}`}
                  >
                    ✨ Discovery AI
                  </button>
                </div>

                <div className={`flex items-center gap-2 px-4 py-2.5 rounded-full ${GLASS_CARD}`}>
                  <span>🔍</span>
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search live posts and creators..."
                    className="w-full bg-transparent text-sm text-white focus:outline-none placeholder:text-white/60"
                  />
                  {searchText && (
                    <button
                      type="button"
                      onClick={() => setSearchText('')}
                      className="text-xs font-bold text-white/75"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {discoverResults.length === 0 ? (
                  <p className="text-xs text-white/65 text-center py-8">
                    No matching posts in database.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {discoverResults.map((p) => (
                      <div key={p.id} className={`p-3.5 rounded-2xl text-xs ${GLASS_CARD}`}>
                        <p className="font-bold text-pink-200 mb-1">
                          {p.author} ({p.handle})
                        </p>
                        <p>{p.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {navTab === 'inbox' && (
              <div className="px-4 pt-4 space-y-4">
                <h1 className="text-xl font-extrabold">Inbox</h1>

                <form
                  onSubmit={handleSendMessage}
                  className={`rounded-[28px] p-4 space-y-2.5 ${GLASS_CARD}`}
                >
                  <input
                    type="text"
                    required
                    value={recipientHandle}
                    onChange={(e) => setRecipientHandle(e.target.value)}
                    placeholder="Recipient @handle"
                    className="w-full rounded-xl bg-white/[0.1] border border-white/25 px-3 py-2 text-xs text-white placeholder:text-white/55 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={messageDraft}
                      onChange={(e) => setMessageDraft(e.target.value)}
                      placeholder={userId ? 'Write a message...' : 'Sign in to send messages...'}
                      className="flex-1 rounded-xl bg-white/[0.1] border border-white/25 px-3 py-2 text-xs text-white placeholder:text-white/55 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={messageBusy}
                      className={`px-4 py-2 rounded-xl text-xs font-bold ${NEON_PINK_BTN}`}
                    >
                      Send
                    </button>
                  </div>
                  {messageStatus && <p className="text-xs text-pink-200">{messageStatus}</p>}
                </form>

                {messages.length === 0 ? (
                  <p className="text-xs text-white/65 text-center py-8">No messages yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {messages.map((m) => (
                      <div key={m.id} className={`p-3.5 rounded-2xl text-xs ${GLASS_CARD}`}>
                        <p className="font-bold text-pink-200">To {m.recipient_handle}</p>
                        <p className="mt-1">{m.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {navTab === 'profile' && (
              <div className="px-4 pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-lg font-extrabold">
                      {accountName || userEmail || 'Guest'}
                    </h1>
                    <p className="text-xs text-white/70">{accountHandle || '@guest'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOverlay('settings')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${GLASS_PILL}`}
                  >
                    Settings
                  </button>
                </div>

                {accountBio && <p className="text-xs text-white/85">{accountBio}</p>}

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className={`p-2.5 rounded-2xl ${GLASS_CARD}`}>
                    <p className="font-extrabold">{followingCount}</p>
                    <p className="text-white/70">Following</p>
                  </div>
                  <div className={`p-2.5 rounded-2xl ${GLASS_CARD}`}>
                    <p className="font-extrabold">{followersCount}</p>
                    <p className="text-white/70">Followers</p>
                  </div>
                  <div className={`p-2.5 rounded-2xl ${GLASS_CARD}`}>
                    <p className="font-extrabold">{myProfilePosts.length}</p>
                    <p className="text-white/70">{profileTab}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOverlay('studio')}
                    className={`flex-1 py-2 rounded-full text-xs font-bold ${NEON_PINK_BTN}`}
                  >
                    Creator Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => (userId ? setCreateOpen(true) : setAuthOpen(true))}
                    className={`flex-1 py-2 rounded-full text-xs font-bold ${GLASS_PILL}`}
                  >
                    {userId ? 'New Post' : 'Sign In'}
                  </button>
                </div>

                <div className="flex gap-4 border-b border-white/15 text-xs font-bold">
                  {(['Posts', 'Saved'] as ProfileTab[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setProfileTab(t)}
                      className={`pb-2 ${
                        profileTab === t
                          ? 'text-[#FF4D94] border-b-2 border-[#ED5B91]'
                          : 'text-white/65'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {myProfilePosts.length === 0 ? (
                    <p className="text-xs text-white/65 py-6 text-center">
                      No {profileTab.toLowerCase()} items yet.
                    </p>
                  ) : (
                    myProfilePosts.map((p) => (
                      <div key={p.id} className={`p-3.5 rounded-2xl text-xs ${GLASS_CARD}`}>
                        {p.content}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </>
        )}

        <nav className="fixed bottom-3 inset-x-0 z-40 px-3">
          <div
            className={`max-w-md mx-auto rounded-[32px] px-4 py-2 flex items-center justify-between ${GLASS_CARD}`}
          >
            <button
              type="button"
              onClick={() => {
                setOverlay('none');
                setNavTab('home');
              }}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${
                overlay === 'none' && navTab === 'home' ? 'text-[#FF4D94]' : 'text-white/80'
              }`}
            >
              <span className="text-base">🏠</span>
              <span>Home</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOverlay('none');
                setNavTab('discover');
              }}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${
                overlay === 'none' && navTab === 'discover' ? 'text-[#FF4D94]' : 'text-white/80'
              }`}
            >
              <span className="text-base">🧭</span>
              <span>Discover</span>
            </button>

            <button
              type="button"
              onClick={() => (userId ? setCreateOpen(true) : setAuthOpen(true))}
              className={`-mt-4 h-14 w-14 rounded-full text-2xl font-light flex items-center justify-center active:scale-95 transition ${NEON_PINK_BTN}`}
              aria-label="Create Post"
            >
              +
            </button>

            <button
              type="button"
              onClick={() => {
                setOverlay('none');
                setNavTab('inbox');
              }}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${
                overlay === 'none' && navTab === 'inbox' ? 'text-[#FF4D94]' : 'text-white/80'
              }`}
            >
              <span className="text-base">💬</span>
              <span>Inbox</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOverlay('none');
                setNavTab('profile');
              }}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${
                overlay === 'none' && navTab === 'profile' ? 'text-[#FF4D94]' : 'text-white/80'
              }`}
            >
              <span className="text-base">👤</span>
              <span>Profile</span>
            </button>
          </div>
        </nav>

        {createOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-end justify-center p-4">
            <form
              onSubmit={handlePublishPost}
              className="w-full max-w-md rounded-[32px] bg-[#1a1030]/95 backdrop-blur-2xl border border-white/25 p-5 space-y-3.5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-base">Create Post</h2>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="text-sm font-bold text-white/75"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['photo', 'video', 'text'] as PostType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setNewType(t)}
                    className={`py-2 rounded-xl text-xs font-bold capitalize ${
                      newType === t ? NEON_PINK_BTN : GLASS_PILL
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <textarea
                rows={3}
                required
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Write a post..."
                className="w-full rounded-2xl bg-white/[0.1] border border-white/25 p-3 text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-[#ED5B91]"
              />

              {newType !== 'text' && (
                <input
                  type="url"
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                  placeholder="Media URL (optional)"
                  className="w-full rounded-2xl bg-white/[0.1] border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-[#ED5B91]"
                />
              )}

              {feedback && <p className="text-xs font-bold text-pink-300">{feedback}</p>}

              <button
                type="submit"
                disabled={posting}
                className={`w-full py-3 rounded-2xl font-bold text-sm disabled:opacity-60 ${NEON_PINK_BTN}`}
              >
                {posting ? 'Publishing...' : 'Publish'}
              </button>
            </form>
          </div>
        )}

        {storyOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-end justify-center p-4">
            <form
              onSubmit={handlePublishStory}
              className="w-full max-w-md rounded-[32px] bg-[#1a1030]/95 backdrop-blur-2xl border border-white/25 p-5 space-y-3.5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-base">Add Story</h2>
                <button
                  type="button"
                  onClick={() => setStoryOpen(false)}
                  className="text-sm font-bold text-white/75"
                >
                  ✕
                </button>
              </div>

              <input
                type="text"
                required
                value={storyCaption}
                onChange={(e) => setStoryCaption(e.target.value)}
                placeholder="Story caption"
                className="w-full rounded-2xl bg-white/[0.1] border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/55 focus:outline-none"
              />
              <input
                type="url"
                value={storyMediaUrl}
                onChange={(e) => setStoryMediaUrl(e.target.value)}
                placeholder="Image URL (optional)"
                className="w-full rounded-2xl bg-white/[0.1] border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/55 focus:outline-none"
              />

              <button
                type="submit"
                disabled={storyBusy}
                className={`w-full py-3 rounded-2xl font-bold text-sm disabled:opacity-60 ${NEON_PINK_BTN}`}
              >
                {storyBusy ? 'Saving...' : 'Share Story'}
              </button>
            </form>
          </div>
        )}

        {activeCommentPost && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-end justify-center p-4">
            <div className="w-full max-w-md rounded-[32px] bg-[#1a1030]/95 backdrop-blur-2xl border border-white/25 p-5 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-sm">Comments</h2>
                <button
                  type="button"
                  onClick={() => setActiveCommentPost(null)}
                  className="text-xs font-bold text-white/75"
                >
                  Close
                </button>
              </div>

              <div className="max-h-48 overflow-y-auto space-y-2">
                {postComments.length === 0 ? (
                  <p className="text-xs text-white/60 py-4 text-center">No comments yet.</p>
                ) : (
                  postComments.map((c) => (
                    <div
                      key={c.id}
                      className="p-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-xs"
                    >
                      {c.body}
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddComment} className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  placeholder={userId ? 'Add a comment...' : 'Sign in to comment...'}
                  className="flex-1 rounded-full bg-white/[0.1] border border-white/25 px-3.5 py-2 text-xs text-white placeholder:text-white/55 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={commentBusy}
                  className={`px-4 py-2 rounded-full text-xs font-bold ${NEON_PINK_BTN}`}
                >
                  Post
                </button>
              </form>
            </div>
          </div>
        )}

        {authOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
            <form
              onSubmit={handleAuthSubmit}
              className="w-full max-w-sm rounded-[32px] bg-[#1a1030]/95 backdrop-blur-2xl border border-white/25 p-5 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-base">
                  {authMode === 'signin' ? 'Sign In' : 'Create Account'}
                </h2>
                <button
                  type="button"
                  onClick={() => setAuthOpen(false)}
                  className="text-xs font-bold text-white/75"
                >
                  Close
                </button>
              </div>

              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email address"
                className="w-full rounded-xl bg-white/[0.1] border border-white/25 px-3 py-2 text-xs text-white placeholder:text-white/55 focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full rounded-xl bg-white/[0.1] border border-white/25 px-3 py-2 text-xs text-white placeholder:text-white/55 focus:outline-none"
              />

              {authMsg && <p className="text-xs font-bold text-pink-300">{authMsg}</p>}

              <button
                type="submit"
                disabled={authBusy}
                className={`w-full py-2.5 rounded-xl text-xs font-extrabold ${NEON_PINK_BTN}`}
              >
                {authBusy ? 'Please wait...' : authMode === 'signin' ? 'Sign In' : 'Sign Up'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
                  setAuthMsg(null);
                }}
                className="w-full text-[11px] font-bold text-pink-200"
              >
                {authMode === 'signin'
                  ? 'Need an account? Sign up'
                  : 'Already have an account? Sign in'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
