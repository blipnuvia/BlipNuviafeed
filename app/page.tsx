                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

type PostType = 'video' | 'photo' | 'text';
type NavTab = 'home' | 'discover' | 'inbox' | 'profile';
type ScreenOverlay =
  | 'none'
  | 'ai'
  | 'studio'
  | 'editor'
  | 'monetization'
  | 'wallet'
  | 'settings'
  | 'welcome';
type FeedSubTab = 'For You' | 'Following' | 'Communities' | 'Explore';
type ProfileTab = 'Posts' | 'Videos' | 'Photos' | 'Communities';

interface PostItem {
  id: string | number;
  created_at?: string;
  type: PostType;
  content: string;
  media_url?: string | null;
  author: string;
  handle: string;
  badge?: string;
  likes: number;
  comments: number;
  shares: number;
}

const STORIES = [
  { id: 'create', name: 'Create', avatar: '', isCreate: true, ring: '' },
  {
    id: 'amara',
    name: 'Amara',
    avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=80',
    isCreate: false,
    ring: 'from-[#FF1E7A] via-[#ED5B91] to-[#C92D70]',
  },
  {
    id: 'eliora',
    name: 'Eliora',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
    isCreate: false,
    ring: 'from-[#A855F7] via-[#EC4899] to-[#F43F5E]',
  },
  {
    id: 'techvibes',
    name: 'TechVibes',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
    isCreate: false,
    ring: 'from-[#6366F1] via-[#A855F7] to-[#EC4899]',
  },
  {
    id: 'inspire',
    name: 'Inspire',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    isCreate: false,
    ring: 'from-[#38BDF8] via-[#A855F7] to-[#ED5B91]',
  },
];

const INITIAL_POSTS: PostItem[] = [
  {
    id: 'seed-1',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    type: 'photo',
    author: 'Amara Okafor',
    handle: '@amara_okafor',
    badge: '#Motivation',
    content: 'Good vibes only! ✨\nDream bigger, grow stronger. 💕',
    media_url:
      'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=900&q=80',
    likes: 24500,
    comments: 892,
    shares: 321,
  },
  {
    id: 'seed-2',
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    type: 'photo',
    author: 'Eliora',
    handle: '@eliora.vibe',
    badge: '#DreamBig',
    content: 'Life is beautiful... 💕✨\nKeep shining! #GoodVibes #Discovery',
    media_url:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80',
    likes: 124700,
    comments: 2100,
    shares: 4432,
  },
];

const TOPICS = [
  {
    title: 'Lifestyle',
    subtitle: 'Live Better',
    image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Technology',
    subtitle: 'Innovate More',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Education',
    subtitle: 'Learn & Grow',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Travel',
    subtitle: 'Explore the World',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80',
  },
];

const COMMUNITIES = [
  {
    name: 'Book Lovers',
    members: '245K members',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80',
  },
  {
    name: 'Creators Hub',
    members: '312K members',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=500&q=80',
  },
];

const MESSAGES = [
  {
    id: 'm1',
    name: 'Eliora 💕',
    preview: 'Hey! How are you doing? 😊',
    time: '2m',
    unread: 2,
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'm2',
    name: 'TechVibes Community',
    preview: 'You: Amazing! 🔥🔥',
    time: '12m',
    unread: 5,
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'm3',
    name: 'David Wilson',
    preview: 'Thanks bro 🙏',
    time: '1h',
    unread: 0,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'm4',
    name: 'Inspire Hub',
    preview: 'New post in the community.',
    time: '2h',
    unread: 0,
    avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=80',
  },
];

const AI_ACTIONS = [
  { label: 'Get content ideas', icon: '✏️' },
  { label: 'Write a script', icon: '📝' },
  { label: 'Edit my video', icon: '🎬' },
  { label: 'Explain a topic', icon: '💡' },
  { label: 'Translate text', icon: '🌐' },
];

const EARNING_METHODS = [
  { title: 'Ad Revenue', desc: 'Get paid from ads on your videos', icon: '📊', preview: '+$580.00' },
  { title: 'Virtual Gifts', desc: 'Receive gifts from fans', icon: '🎁', preview: '+$210.00' },
  { title: 'Subscriptions', desc: 'Offer exclusive content', icon: '👑', preview: '+$320.50' },
  { title: 'Brand Partnerships', desc: 'Work with brands', icon: '🤝', preview: '+$138.00' },
  { title: 'Digital Products', desc: 'Sell ebooks, courses & more', icon: '🛍️', preview: 'Available' },
  { title: 'Live Streaming', desc: 'Earn through live sessions', icon: '📡', preview: 'Eligible' },
];

function formatCount(num: number) {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}

const GLASS_CARD =
  'bg-white/[0.12] backdrop-blur-2xl border border-white/25 shadow-[0_10px_34px_rgba(8,5,24,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]';
const GLASS_PILL =
  'bg-white/[0.13] hover:bg-white/[0.2] backdrop-blur-xl border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]';
const NEON_PINK_BTN =
  'bg-gradient-to-r from-[#FF1E7A] via-[#ED5B91] to-[#C92D70] text-white border border-white/35 shadow-[0_6px_24px_rgba(237,91,145,0.55),inset_0_1px_1px_rgba(255,255,255,0.55)]';

export default function DiscoveryShowcasePage() {
  const [navTab, setNavTab] = useState<NavTab>('home');
  const [overlay, setOverlay] = useState<ScreenOverlay>('none');
  const [feedSubTab, setFeedSubTab] = useState<FeedSubTab>('For You');
  const [profileTab, setProfileTab] = useState<ProfileTab>('Posts');
  const [walletTab, setWalletTab] = useState<'Overview' | 'Transactions' | 'Payouts'>('Overview');
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [searchText, setSearchText] = useState('');
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  // Discover AI state
  const [aiInput, setAiInput] = useState('');
  const [aiReply, setAiReply] = useState(
    'Hello Godsworld! 👋 I’m Discover AI. How can I help you today?'
  );

  // Video Editor state
  const [editorTool, setEditorTool] = useState('Trim');
  const [editorNotice, setEditorNotice] = useState<string | null>(null);

  // Create Post modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newType, setNewType] = useState<PostType>('photo');
  const [newContent, setNewContent] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [posting, setPosting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const loadPosts = async () => {
      if (!supabase) return;
      const { data, error } = await supabase
        .from('posts')
        .select('id, created_at, type, content, media_url')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        const mapped: PostItem[] = data.map((row: any, i: number) => ({
          id: row.id ?? `db-${i}`,
          created_at: row.created_at,
          type: (['video', 'photo', 'text'].includes(row.type) ? row.type : 'photo') as PostType,
          content: row.content || '',
          media_url: row.media_url || null,
          author: 'Amara Okafor',
          handle: '@amara_okafor',
          badge: '#Discovery',
          likes: 340 + i * 29,
          comments: 24 + i * 5,
          shares: 12 + i * 3,
        }));
        setPosts([...mapped, ...INITIAL_POSTS]);
      }
    };
    loadPosts();
  }, []);

  const toggleLike = (id: string | number) => {
    const key = String(id);
    setLikedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleSave = (id: string | number) => {
    const key = String(id);
    setSavedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    setPosting(true);
    setFeedback(null);

    const payload = {
      type: newType,
      content: newContent.trim(),
      media_url: newType === 'text' ? null : newMediaUrl.trim() || null,
    };

    try {
      if (supabase) {
        const { data, error } = await supabase
          .from('posts')
          .insert([payload])
          .select('id, created_at, type, content, media_url');
        if (error) throw new Error(error.message);

        const created: PostItem = {
          id: data?.[0]?.id ?? `local-${Date.now()}`,
          created_at: data?.[0]?.created_at ?? new Date().toISOString(),
          type: payload.type,
          content: payload.content,
          media_url: payload.media_url,
          author: 'Amara Okafor',
          handle: '@amara_okafor',
          badge: '#NewPost',
          likes: 1,
          comments: 0,
          shares: 0,
        };
        setPosts((prev) => [created, ...prev]);
        setFeedback('Published live to Supabase!');
      } else {
        setPosts((prev) => [
          {
            id: `local-${Date.now()}`,
            created_at: new Date().toISOString(),
            type: payload.type,
            content: payload.content,
            media_url: payload.media_url,
            author: 'Amara Okafor',
            handle: '@amara_okafor',
            badge: '#NewPost',
            likes: 1,
            comments: 0,
            shares: 0,
          },
          ...prev,
        ]);
        setFeedback('Added to feed!');
      }

      setNewContent('');
      setNewMediaUrl('');
      setTimeout(() => {
        setCreateOpen(false);
        setFeedback(null);
      }, 600);
    } catch (err: any) {
      setFeedback(err.message || 'Failed to publish');
    } finally {
      setPosting(false);
    }
  };

  const filteredPosts = useMemo(() => {
    if (!searchText.trim()) return posts;
    const q = searchText.toLowerCase();
    return posts.filter(
      (p) =>
        p.content.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        (p.badge && p.badge.toLowerCase().includes(q))
    );
  }, [posts, searchText]);

  const handleAiAction = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setAiReply(
      `Here’s a structured outline for "${clean}": open with a relatable hook, show real value in 3 steps, and invite viewers to comment.`
    );
    setAiInput('');
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden text-white pb-28 bg-[#120b24]">
      {/* Violet / Magenta / Indigo Atmospheric Glow Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-24 -left-16 h-96 w-96 rounded-full bg-[#9b2c9b]/45 blur-[110px]" />
        <div className="absolute top-1/4 -right-20 h-96 w-96 rounded-full bg-[#3b2896]/55 blur-[120px]" />
        <div className="absolute bottom-16 left-1/4 h-96 w-96 rounded-full bg-[#c92d70]/35 blur-[115px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a0f33]/55 via-[#140c29]/45 to-[#0d071c]/80" />
      </div>

      <div className="relative z-10 max-w-md mx-auto min-h-screen">
        {/* ==================== OVERLAY SCREENS ==================== */}
        {overlay !== 'none' ? (
          <div className="px-4 pt-4 space-y-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() =>
                  setOverlay(
                    overlay === 'wallet' || overlay === 'monetization' || overlay === 'editor'
                      ? 'studio'
                      : 'none'
                  )
                }
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${GLASS_PILL}`}
              >
                ← Back
              </button>

              <h1 className="text-base font-extrabold tracking-tight flex items-center gap-1.5">
                {overlay === 'ai' && (
                  <>
                    <span>Discover AI</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FF1E7A] text-[10px] font-extrabold">
                      Pro
                    </span>
                  </>
                )}
                {overlay === 'studio' && (
                  <>
                    <span>Creator Studio</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/25 text-amber-200 border border-amber-300/40 text-[10px] font-extrabold">
                      👑 Free
                    </span>
                  </>
                )}
                {overlay === 'editor' && (
                  <>
                    <span>Video Editor</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/25 text-amber-200 border border-amber-300/40 text-[10px] font-extrabold">
                      👑 Pro
                    </span>
                  </>
                )}
                {overlay === 'monetization' && 'Monetization'}
                {overlay === 'wallet' && 'Creator Wallet'}
                {overlay === 'settings' && 'Settings'}
                {overlay === 'welcome' && 'Discovery'}
              </h1>

              <button
                onClick={() => setOverlay('welcome')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${GLASS_PILL}`}
              >
                About
              </button>
            </div>

            {/* 1. DISCOVER AI SCREEN */}
            {overlay === 'ai' && (
              <div className="space-y-3">
                <div className={`rounded-[28px] p-4 space-y-3 ${GLASS_CARD}`}>
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-[#FF1E7A] via-purple-500 to-indigo-500 flex items-center justify-center text-3xl shadow-lg">
                      🤖
                    </div>
                    <p className="text-sm font-bold leading-snug text-white">{aiReply}</p>
                  </div>

                  <div className="space-y-2 pt-1">
                    {AI_ACTIONS.map((act) => (
                      <button
                        key={act.label}
                        onClick={() => handleAiAction(act.label)}
                        className={`w-full px-4 py-3 rounded-2xl flex items-center gap-2.5 text-left text-xs font-bold transition ${GLASS_PILL}`}
                      >
                        <span>{act.icon}</span>
                        <span>{act.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAiAction(aiInput);
                  }}
                  className={`flex items-center gap-2 p-2 rounded-full ${GLASS_CARD}`}
                >
                  <span className="pl-2 text-base">🎙️</span>
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-transparent px-2 py-1.5 text-xs text-white placeholder:text-white/55 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className={`h-9 w-9 rounded-full flex items-center justify-center font-bold ${NEON_PINK_BTN}`}
                  >
                    ➤
                  </button>
                </form>
              </div>
            )}

            {/* 2. CREATOR STUDIO SCREEN */}
            {overlay === 'studio' && (
              <div className="space-y-4">
                <div className={`rounded-[28px] p-4 space-y-3 ${GLASS_CARD}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={STORIES[4].avatar}
                        alt="Godsworld John"
                        className="h-14 w-14 rounded-full object-cover ring-2 ring-[#ED5B91]"
                      />
                      <div>
                        <p className="font-extrabold text-base">Godsworld John ✔</p>
                        <p className="text-xs text-white/70">@godsworld_john</p>
                      </div>
                    </div>
                    <span className="text-2xl">📈</span>
                  </div>

                  <p className="text-xs text-white/85">Dream. Create. Inspire. 💕</p>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2.5 rounded-2xl bg-white/[0.08] border border-white/15">
                      <p className="font-extrabold">1.2M</p>
                      <p className="text-[10px] text-white/65">Views</p>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-white/[0.08] border border-white/15">
                      <p className="font-extrabold">356</p>
                      <p className="text-[10px] text-white/65">Following</p>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-white/[0.08] border border-white/15">
                      <p className="font-extrabold">98</p>
                      <p className="text-[10px] text-white/65">Posts</p>
                    </div>
                  </div>
                </div>

                {/* Your Earnings Preview Banner */}
                <div className={`rounded-[28px] p-4 flex items-center justify-between ${NEON_PINK_BTN}`}>
                  <div>
                    <p className="text-xs font-semibold text-white/90">Your Earnings (Preview)</p>
                    <p className="text-2xl font-extrabold">$1,248.50</p>
                  </div>
                  <button
                    onClick={() => setOverlay('wallet')}
                    className="px-4 py-2 rounded-full bg-white text-[#C92D70] text-xs font-extrabold shadow"
                  >
                    View Wallet →
                  </button>
                </div>

                {/* Studio Tools Grid */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold">Studio Tools</h2>
                    <span className="text-xs font-bold text-pink-300">See all &gt;</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    {[
                      { label: 'Analytics', target: 'wallet' as ScreenOverlay, icon: '📊' },
                      { label: 'Video Editor', target: 'editor' as ScreenOverlay, icon: '✂️' },
                      { label: 'Discover AI', target: 'ai' as ScreenOverlay, icon: '✨' },
                      { label: 'Monetization', target: 'monetization' as ScreenOverlay, icon: '💰' },
                      { label: 'Content Mgr', target: 'none' as ScreenOverlay, icon: '📁' },
                      { label: 'Brand Deals', target: 'monetization' as ScreenOverlay, icon: '💎' },
                      { label: 'Live Studio', target: 'monetization' as ScreenOverlay, icon: '🎥' },
                      { label: 'Settings', target: 'settings' as ScreenOverlay, icon: '•••' },
                    ].map((t) => (
                      <button
                        key={t.label}
                        onClick={() => {
                          if (t.target === 'none') setNavTab('profile');
                          setOverlay(t.target);
                        }}
                        className={`p-3 rounded-2xl flex flex-col items-center gap-1 ${GLASS_CARD}`}
                      >
                        <span className="text-lg">{t.icon}</span>
                        <span className="text-[10px] font-bold leading-tight">{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. VIDEO EDITOR SCREEN */}
            {overlay === 'editor' && (
              <div className={`rounded-[28px] p-4 space-y-4 ${GLASS_CARD}`}>
                <div className="relative rounded-2xl overflow-hidden aspect-video bg-black/70 border border-white/20">
                  <img
                    src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80"
                    alt="Timeline Preview"
                    className="h-full w-full object-cover opacity-85"
                  />
                  <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-black/70 text-[11px] font-semibold">
                    00:00 / 00:30 · {editorTool}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  {['Trim', 'Text', 'Effects', 'Filters', 'Music', 'Stickers', 'Transitions', 'AI Edit'].map(
                    (tool) => (
                      <button
                        key={tool}
                        onClick={() => setEditorTool(tool)}
                        className={`py-2 px-1 rounded-xl text-[11px] font-bold transition ${
                          editorTool === tool ? NEON_PINK_BTN : GLASS_PILL
                        }`}
                      >
                        {tool}
                      </button>
                    )
                  )}
                </div>

                {editorNotice && (
                  <p className="text-xs font-bold text-pink-200">{editorNotice}</p>
                )}

                <button
                  onClick={() => setEditorNotice(`Ready to export clip with "${editorTool}".`)}
                  className={`w-full py-3 rounded-2xl text-xs font-extrabold ${NEON_PINK_BTN}`}
                >
                  Export Video →
                </button>
              </div>
            )}

            {/* 4. MONETIZATION SCREEN */}
            {overlay === 'monetization' && (
              <div className="space-y-3">
                <div className={`rounded-[28px] p-4 ${NEON_PINK_BTN}`}>
                  <h2 className="font-extrabold text-base">Turn Your Creativity Into Income</h2>
                  <p className="text-xs text-white/90 mt-0.5">
                    Earn from ads, gifts, subscriptions and more.
                  </p>
                </div>

                <div className="space-y-2">
                  {EARNING_METHODS.map((m) => (
                    <div
                      key={m.title}
                      className={`flex items-center justify-between p-3.5 rounded-2xl ${GLASS_CARD}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{m.icon}</span>
                        <div>
                          <p className="font-bold text-xs">{m.title}</p>
                          <p className="text-[11px] text-white/70">{m.desc}</p>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-pink-200">{m.preview}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. CREATOR WALLET SCREEN */}
            {overlay === 'wallet' && (
              <div className="space-y-3">
                <div className={`rounded-[28px] p-4 space-y-2.5 ${NEON_PINK_BTN}`}>
                  <p className="text-xs font-semibold text-white/90">Wallet Balance (Preview)</p>
                  <p className="text-2xl font-extrabold">$1,248.50</p>
                  <button
                    onClick={() => setOverlay('monetization')}
                    className="px-4 py-1.5 rounded-full bg-white text-[#C92D70] text-xs font-extrabold"
                  >
                    Withdraw →
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(['Overview', 'Transactions', 'Payouts'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setWalletTab(tab)}
                      className={`py-2 rounded-xl text-xs font-bold ${
                        walletTab === tab ? NEON_PINK_BTN : GLASS_PILL
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className={`rounded-[28px] p-4 space-y-2.5 ${GLASS_CARD}`}>
                  {[
                    { label: 'Ad Revenue', amount: '+$580.00' },
                    { label: 'Gifts', amount: '+$210.00' },
                    { label: 'Subscriptions', amount: '+$320.50' },
                    { label: 'Brand Deals', amount: '+$138.00' },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between text-xs font-bold">
                      <span>{row.label}</span>
                      <span className="text-pink-200">{row.amount}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. SETTINGS SCREEN */}
            {overlay === 'settings' && (
              <div className={`rounded-[28px] p-4 space-y-3 ${GLASS_CARD}`}>
                {[
                  { title: 'Account', sub: 'Edit profile, username, email' },
                  { title: 'Privacy & Security', sub: 'Control your privacy' },
                  { title: 'Notifications', sub: 'Manage alerts' },
                  { title: 'Appearance', sub: 'Violet Glassmorphism' },
                  { title: 'Language', sub: 'English' },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center justify-between py-2 border-b border-white/15 last:border-none"
                  >
                    <div>
                      <p className="text-xs font-bold">{item.title}</p>
                      <p className="text-[11px] text-white/65">{item.sub}</p>
                    </div>
                    <span className="text-xs text-white/70">&gt;</span>
                  </div>
                ))}
              </div>
            )}

            {/* 7. WELCOME / JOIN DISCOVERY SCREEN */}
            {overlay === 'welcome' && (
              <div className={`rounded-[32px] p-5 text-center space-y-4 ${GLASS_CARD}`}>
                <div
                  className={`h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-2xl font-black ${NEON_PINK_BTN}`}
                >
                  D
                </div>
                <div>
                  <h2 className="text-xl font-extrabold">Discovery</h2>
                  <p className="text-xs text-white/80">Discover · Connect · Belong</p>
                </div>
                <div className="space-y-2 text-left text-xs font-semibold">
                  <p>✓ Connect with people and communities</p>
                  <p>✓ Create amazing content</p>
                  <p>✓ Earn &amp; grow your income</p>
                  <p>✓ Explore new opportunities</p>
                  <p>✓ Be part of something bigger</p>
                </div>
                <button
                  onClick={() => setOverlay('none')}
                  className={`w-full py-3 rounded-full text-xs font-extrabold ${NEON_PINK_BTN}`}
                >
                  Join Discovery →
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* ==================== HOME TAB ==================== */}
            {navTab === 'home' && (
              <div className="px-4 pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`h-11 w-11 rounded-2xl flex items-center justify-center text-xl font-black ${NEON_PINK_BTN}`}
                    >
                      D
                    </div>
                    <div>
                      <h1 className="text-lg font-extrabold tracking-tight leading-tight">
                        Discovery
                      </h1>
                      <p className="text-[11px] text-white/70 font-medium">
                        Discover · Connect · Belong
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setOverlay('ai')}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold ${GLASS_PILL}`}
                    >
                      ✨ AI
                    </button>
                    <button
                      onClick={() => setOverlay('studio')}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold ${GLASS_PILL}`}
                    >
                      Studio
                    </button>
                    <button
                      onClick={() => setNavTab('profile')}
                      className="h-9 w-9 rounded-full overflow-hidden ring-2 ring-[#ED5B91]/70"
                    >
                      <img
                        src={STORIES[1].avatar}
                        alt="Profile"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  </div>
                </div>

                {/* Sub-navigation Pills */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {(['For You', 'Following', 'Communities', 'Explore'] as FeedSubTab[]).map(
                    (tab) => (
                      <button
                        key={tab}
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
                    )
                  )}
                </div>

                {/* Stories Row */}
                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-0.5">
                  {STORIES.map((st) => (
                    <button
                      key={st.id}
                      onClick={() => (st.isCreate ? setCreateOpen(true) : setOverlay('studio'))}
                      className="flex flex-col items-center gap-1 shrink-0"
                    >
                      {st.isCreate ? (
                        <div className="h-14 w-14 rounded-full bg-white/[0.1] border border-dashed border-white/50 flex items-center justify-center text-2xl text-[#FF4D94] font-light">
                          +
                        </div>
                      ) : (
                        <div className={`p-[2.5px] rounded-full bg-gradient-to-tr ${st.ring}`}>
                          <img
                            src={st.avatar}
                            alt={st.name}
                            className="h-[52px] w-[52px] rounded-full object-cover border-2 border-[#160d2b]"
                          />
                        </div>
                      )}
                      <span className="text-[11px] font-semibold text-white/90">{st.name}</span>
                    </button>
                  ))}
                </div>

                {/* Feed Cards */}
                <div className="space-y-4">
                  {posts.map((post) => {
                    const liked = !!likedIds[String(post.id)];
                    const saved = !!savedIds[String(post.id)];
                    const totalLikes = post.likes + (liked ? 1 : 0);

                    return (
                      <article
                        key={post.id}
                        className={`rounded-[30px] p-4 space-y-3 ${GLASS_CARD}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={STORIES[1].avatar}
                              alt={post.author}
                              className="h-10 w-10 rounded-full object-cover ring-1 ring-white/40"
                            />
                            <div>
                              <p className="font-bold text-sm">{post.author} ✔</p>
                              <p className="text-[11px] text-white/65">2h ago · Community</p>
                            </div>
                          </div>
                          <span className="text-xs text-white/75">•••</span>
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
                              onClick={() => toggleLike(post.id)}
                              className={liked ? 'text-[#FF4D94]' : 'text-white/90'}
                            >
                              {liked ? '♥' : '♡'} {formatCount(totalLikes)}
                            </button>
                            <span>💬 {formatCount(post.comments)}</span>
                            <span>➤ {formatCount(post.shares)}</span>
                          </div>
                          <button
                            onClick={() => toggleSave(post.id)}
                            className={saved ? 'text-[#FF4D94]' : 'text-white/90'}
                          >
                            {saved ? '🔖' : '📑'}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ==================== DISCOVER TAB ==================== */}
            {navTab === 'discover' && (
              <div className="px-4 pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`h-10 w-10 rounded-2xl flex items-center justify-center font-black text-lg ${NEON_PINK_BTN}`}
                    >
                      D
                    </div>
                    <h1 className="text-lg font-extrabold">Discovery</h1>
                  </div>
                  <button
                    onClick={() => setOverlay('studio')}
                    className={`px-3 py-1 rounded-full text-xs font-bold ${GLASS_PILL}`}
                  >
                    Studio
                  </button>
                </div>

                <div className={`flex items-center gap-2 px-4 py-2.5 rounded-full ${GLASS_CARD}`}>
                  <span>🔍</span>
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search Discovery..."
                    className="w-full bg-transparent text-sm text-white focus:outline-none placeholder:text-white/60"
                  />
                </div>

                <div className={`rounded-[28px] p-4 flex items-center justify-between ${GLASS_CARD}`}>
                  <div className="space-y-1.5 max-w-[70%]">
                    <h2 className="text-base font-extrabold">Discover AI</h2>
                    <p className="text-xs text-white/80">Ask. Create. Explore.</p>
                    <button
                      onClick={() => setOverlay('ai')}
                      className={`mt-1 px-4 py-1.5 rounded-full text-xs font-bold ${NEON_PINK_BTN}`}
                    >
                      Chat Now →
                    </button>
                  </div>
                  <span className="text-4xl">🤖</span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold">Explore Topics</h3>
                    <span className="text-xs font-bold text-pink-300">See all &gt;</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {TOPICS.map((topic) => (
                      <button
                        key={topic.title}
                        onClick={() => setSearchText(topic.title)}
                        className="relative h-24 rounded-2xl overflow-hidden text-left border border-white/25"
                      >
                        <img
                          src={topic.image}
                          alt={topic.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                        <div className="relative z-10 h-full p-3 flex flex-col justify-end text-white">
                          <p className="font-extrabold text-sm">{topic.title}</p>
                          <p className="text-[11px] text-white/80">{topic.subtitle}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold">Communities</h3>
                    <span className="text-xs font-bold text-pink-300">See all &gt;</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {COMMUNITIES.map((c) => (
                      <div
                        key={c.name}
                        className="relative h-24 rounded-2xl overflow-hidden border border-white/25"
                      >
                        <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                        <div className="relative z-10 h-full p-3 flex flex-col justify-end text-white">
                          <p className="font-bold text-sm">{c.name}</p>
                          <p className="text-[11px] text-white/80">{c.members}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {searchText.trim() && (
                  <div className="space-y-2">
                    {filteredPosts.map((p) => (
                      <div
                        key={p.id}
                        className={`p-3 rounded-2xl text-xs font-medium ${GLASS_CARD}`}
                      >
                        <span className="font-bold">{p.author}:</span> {p.content}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ==================== INBOX TAB ==================== */}
            {navTab === 'inbox' && (
              <div className="px-4 pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h1 className="text-xl font-extrabold">Messages</h1>
                  <button
                    onClick={() => setCreateOpen(true)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${GLASS_PILL}`}
                  >
                    + New
                  </button>
                </div>

                <div className="space-y-2.5">
                  {MESSAGES.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex items-center justify-between p-3.5 rounded-3xl ${GLASS_CARD}`}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={msg.avatar}
                          alt={msg.name}
                          className="h-12 w-12 rounded-full object-cover ring-1 ring-white/40"
                        />
                        <div>
                          <p className="font-bold text-sm">{msg.name}</p>
                          <p className="text-xs text-white/70">{msg.preview}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-[11px] text-white/60">{msg.time}</span>
                        {msg.unread > 0 && (
                          <span
                            className={`h-5 w-5 rounded-full text-[10px] font-bold flex items-center justify-center ${NEON_PINK_BTN}`}
                          >
                            {msg.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==================== PROFILE TAB ==================== */}
            {navTab === 'profile' && (
              <div className="space-y-3">
                <div className="relative h-36 w-full">
                  <img
                    src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80"
                    alt="Cover"
                    className="h-full w-full object-cover"
                  />
                  <button
                    onClick={() => setOverlay('settings')}
                    className={`absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center ${GLASS_PILL}`}
                  >
                    ⚙️
                  </button>
                </div>

                <div className="px-4 -mt-10 flex flex-col items-center text-center space-y-2">
                  <img
                    src={STORIES[1].avatar}
                    alt="Amara Okafor"
                    className="h-20 w-20 rounded-full object-cover border-4 border-white/80 shadow-lg"
                  />
                  <div>
                    <h1 className="text-lg font-extrabold">Amara Okafor ✔</h1>
                    <p className="text-xs text-white/70">@amara_okafor</p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 py-1 w-full max-w-xs text-xs">
                    <div className={`p-2 rounded-2xl ${GLASS_CARD}`}>
                      <p className="font-extrabold">248</p>
                      <p className="text-white/70">Following</p>
                    </div>
                    <div className={`p-2 rounded-2xl ${GLASS_CARD}`}>
                      <p className="font-extrabold">1.2M</p>
                      <p className="text-white/70">Followers</p>
                    </div>
                    <div className={`p-2 rounded-2xl ${GLASS_CARD}`}>
                      <p className="font-extrabold">362</p>
                      <p className="text-white/70">Likes</p>
                    </div>
                  </div>

                  <p className="text-xs text-white/85">
                    Dream. Create. Inspire. 💕
                    <br />A global citizen 🌍
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => setOverlay('studio')}
                      className={`px-6 py-2 rounded-full text-xs font-bold ${NEON_PINK_BTN}`}
                    >
                      Creator Studio
                    </button>
                    <button
                      onClick={() => setCreateOpen(true)}
                      className={`px-4 py-2 rounded-full text-xs font-bold ${GLASS_PILL}`}
                    >
                      New Post
                    </button>
                  </div>

                  <div className="flex items-center justify-around w-full border-b border-white/15 pt-2 text-xs font-bold">
                    {(['Posts', 'Videos', 'Photos', 'Communities'] as ProfileTab[]).map((t) => (
                      <button
                        key={t}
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

                  <div className="grid grid-cols-3 gap-1.5 w-full pt-1">
                    {posts.map((p) => (
                      <div
                        key={p.id}
                        className="aspect-square rounded-2xl overflow-hidden border border-white/20"
                      >
                        <img
                          src={p.media_url || STORIES[1].avatar}
                          alt={p.content}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ==================== 5-ITEM GLASS BOTTOM DOCK ==================== */}
        <nav className="fixed bottom-3 inset-x-0 z-40 px-3">
          <div
            className={`max-w-md mx-auto rounded-[32px] px-4 py-2 flex items-center justify-between ${GLASS_CARD}`}
          >
            <button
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
              onClick={() => setCreateOpen(true)}
              className={`-mt-4 h-14 w-14 rounded-full text-2xl font-light flex items-center justify-center active:scale-95 transition ${NEON_PINK_BTN}`}
              aria-label="Create Post"
            >
              +
            </button>

            <button
              onClick={() => {
                setOverlay('none');
                setNavTab('inbox');
              }}
              className={`relative flex flex-col items-center gap-0.5 text-[11px] font-bold ${
                overlay === 'none' && navTab === 'inbox' ? 'text-[#FF4D94]' : 'text-white/80'
              }`}
            >
              <span className="text-base">💬</span>
              <span>Inbox</span>
              <span
                className={`-top-1 right-0 absolute h-4 w-4 rounded-full text-[10px] font-bold flex items-center justify-center ${NEON_PINK_BTN}`}
              >
                5
              </span>
            </button>

            <button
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

        {/* ==================== CREATE POST MODAL ==================== */}
        {createOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-end justify-center p-4">
            <form
              onSubmit={handlePublish}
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
                placeholder="Good vibes only! Share something..."
                className="w-full rounded-2xl bg-white/[0.1] border border-white/25 p-3 text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-[#ED5B91]"
              />

              {newType !== 'text' && (
                <input
                  type="url"
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                  placeholder="Image URL (optional)"
                  className="w-full rounded-2xl bg-white/[0.1] border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-[#ED5B91]"
                />
              )}

              {feedback && <p className="text-xs font-bold text-pink-300">{feedback}</p>}

              <button
                type="submit"
                disabled={posting}
                className={`w-full py-3 rounded-2xl font-bold text-sm disabled:opacity-60 ${NEON_PINK_BTN}`}
              >
                {posting ? 'Publishing...' : 'Publish to Discovery'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
