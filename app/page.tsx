'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

type PostType = 'video' | 'photo' | 'text';
type NavTab = 'home' | 'discover' | 'inbox' | 'profile';
type StudioPage = 'none' | 'ai' | 'studio' | 'editor' | 'monetization' | 'wallet' | 'settings';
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
    ring: 'from-[#ED5B91] to-[#C92D70]',
  },
  {
    id: 'eliora',
    name: 'Eliora',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
    isCreate: false,
    ring: 'from-[#ED5B91] to-fuchsia-500',
  },
  {
    id: 'techvibes',
    name: 'TechVibes',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
    isCreate: false,
    ring: 'from-indigo-500 to-[#ED5B91]',
  },
  {
    id: 'inspire',
    name: 'Inspire',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    isCreate: false,
    ring: 'from-purple-500 to-[#ED5B91]',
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

const AI_PROMPTS = [
  'Get content ideas',
  'Write a script',
  'Edit my video',
  'Explain a topic',
  'Translate text',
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

export default function DiscoveryEcosystemPage() {
  const [navTab, setNavTab] = useState<NavTab>('home');
  const [studioPage, setStudioPage] = useState<StudioPage>('none');
  const [feedSubTab, setFeedSubTab] = useState<FeedSubTab>('For You');
  const [profileTab, setProfileTab] = useState<ProfileTab>('Posts');
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [searchText, setSearchText] = useState('');
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  // Discover AI local state
  const [aiInput, setAiInput] = useState('');
  const [aiReply, setAiReply] = useState(
    'Hello Godsworld! 👋 I’m Discover AI. How can I help you today?'
  );

  // Video Editor preview state
  const [editorTool, setEditorTool] = useState('Trim');
  const [editorStatus, setEditorStatus] = useState<string | null>(null);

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

  const runAiPrompt = (promptText: string) => {
    const clean = promptText.trim();
    if (!clean) return;
    setAiReply(
      `Drafting for "${clean}" — Hook in the first 3 seconds, pair with a bold visual, and close with a community question.`
    );
    setAiInput('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FCE7F1] via-[#EEE9FA] to-[#FFFFFF] text-[#171525] pb-24">
      <div className="max-w-md mx-auto min-h-screen relative">
        {/* ==================== SUB-PAGES (STUDIO / AI / WALLET / SETTINGS) ==================== */}
        {studioPage !== 'none' ? (
          <div className="px-4 pt-3 space-y-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() =>
                  setStudioPage(
                    studioPage === 'wallet' || studioPage === 'monetization' || studioPage === 'editor'
                      ? 'studio'
                      : 'none'
                  )
                }
                className="text-sm font-bold text-[#171525] px-2.5 py-1 rounded-full bg-white/80 border border-white"
              >
                ← Back
              </button>
              <h1 className="text-base font-extrabold capitalize">
                {studioPage === 'ai'
                  ? 'Discover AI'
                  : studioPage === 'studio'
                  ? 'Creator Studio'
                  : studioPage === 'editor'
                  ? 'Video Editor'
                  : studioPage}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FCE7F1] text-[#C92D70] text-[11px] font-bold">
                {studioPage === 'wallet' ? 'Preview' : 'Free'}
              </span>
            </div>

            {studioPage === 'ai' && (
              <div className="space-y-3 rounded-3xl bg-white/85 backdrop-blur-xl border border-white p-4 shadow-sm">
                <div className="p-3.5 rounded-2xl bg-[#FCE7F1]/70 text-sm font-semibold text-[#171525]">
                  {aiReply}
                </div>
                <div className="space-y-2">
                  {AI_PROMPTS.map((item) => (
                    <button
                      key={item}
                      onClick={() => runAiPrompt(item)}
                      className="w-full text-left px-3.5 py-2.5 rounded-2xl bg-[#EEE9FA]/80 hover:bg-[#FCE7F1] text-xs font-bold text-[#171525] transition"
                    >
                      ✏️ {item}
                    </button>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runAiPrompt(aiInput);
                  }}
                  className="flex items-center gap-2 pt-1"
                >
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3.5 py-2 rounded-full bg-white border border-pink-200 text-xs focus:outline-none focus:border-[#ED5B91]"
                  />
                  <button
                    type="submit"
                    className="h-9 w-9 rounded-full bg-[#ED5B91] text-white font-bold text-sm flex items-center justify-center"
                  >
                    ➤
                  </button>
                </form>
              </div>
            )}

            {studioPage === 'studio' && (
              <div className="space-y-4">
                <div className="rounded-3xl bg-white/85 border border-white p-4 text-center space-y-2 shadow-sm">
                  <img
                    src={STORIES[4].avatar}
                    alt="Creator"
                    className="h-16 w-16 rounded-full object-cover mx-auto ring-2 ring-[#ED5B91]"
                  />
                  <div>
                    <p className="font-extrabold text-base">Godsworld John ✔</p>
                    <p className="text-xs text-[#6d6887]">@godsworld_john</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                    <div className="p-2 rounded-2xl bg-[#EEE9FA]/70">
                      <p className="font-extrabold">1.2M</p>
                      <p className="text-[10px] text-[#6d6887]">Views</p>
                    </div>
                    <div className="p-2 rounded-2xl bg-[#EEE9FA]/70">
                      <p className="font-extrabold">356</p>
                      <p className="text-[10px] text-[#6d6887]">Following</p>
                    </div>
                    <div className="p-2 rounded-2xl bg-[#EEE9FA]/70">
                      <p className="font-extrabold">98</p>
                      <p className="text-[10px] text-[#6d6887]">Posts</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl bg-gradient-to-r from-[#ED5B91] to-[#C92D70] text-white p-4 flex items-center justify-between shadow-md">
                  <div>
                    <p className="text-xs font-semibold text-white/85">Estimated Earnings (Preview)</p>
                    <p className="text-2xl font-extrabold">$1,248.50</p>
                  </div>
                  <button
                    onClick={() => setStudioPage('wallet')}
                    className="px-4 py-2 rounded-full bg-white text-[#C92D70] text-xs font-extrabold"
                  >
                    View Wallet →
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    { label: 'Analytics', target: 'wallet' as StudioPage, icon: '📊' },
                    { label: 'Video Editor', target: 'editor' as StudioPage, icon: '✂️' },
                    { label: 'Discover AI', target: 'ai' as StudioPage, icon: '✨' },
                    { label: 'Monetization', target: 'monetization' as StudioPage, icon: '💰' },
                  ].map((tool) => (
                    <button
                      key={tool.label}
                      onClick={() => setStudioPage(tool.target)}
                      className="p-3 rounded-2xl bg-white/85 border border-white flex flex-col items-center gap-1 shadow-sm"
                    >
                      <span className="text-lg">{tool.icon}</span>
                      <span className="text-[10px] font-bold leading-tight">{tool.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {studioPage === 'editor' && (
              <div className="rounded-3xl bg-white/85 border border-white p-4 space-y-4 shadow-sm">
                <div className="relative rounded-2xl overflow-hidden aspect-video bg-black">
                  <img
                    src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80"
                    alt="Timeline Preview"
                    className="h-full w-full object-cover opacity-85"
                  />
                  <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-black/65 text-white text-[11px] font-semibold">
                    00:00 / 00:30 · {editorTool}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {['Trim', 'Text', 'Effects', 'Filters', 'Music', 'Captions'].map((tool) => (
                    <button
                      key={tool}
                      onClick={() => setEditorTool(tool)}
                      className={`py-2 rounded-xl text-xs font-bold border ${
                        editorTool === tool
                          ? 'bg-[#ED5B91] text-white border-[#ED5B91]'
                          : 'bg-[#EEE9FA]/70 text-[#171525] border-white'
                      }`}
                    >
                      {tool}
                    </button>
                  ))}
                </div>
                {editorStatus && (
                  <p className="text-xs font-bold text-[#C92D70]">{editorStatus}</p>
                )}
                <button
                  onClick={() => setEditorStatus(`Prepared "${editorTool}" preview for export.`)}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#ED5B91] to-[#C92D70] text-white font-bold text-xs"
                >
                  Export Video →
                </button>
              </div>
            )}

            {studioPage === 'monetization' && (
              <div className="space-y-3">
                <div className="rounded-3xl bg-gradient-to-r from-[#ED5B91] to-[#C92D70] text-white p-4 shadow-md">
                  <h2 className="font-extrabold text-base">Turn Your Creativity Into Income</h2>
                  <p className="text-xs text-white/85 mt-0.5">
                    Programme eligibility is verified server-side per track.
                  </p>
                </div>
                <div className="space-y-2">
                  {EARNING_METHODS.map((m) => (
                    <div
                      key={m.title}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-white/85 border border-white shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{m.icon}</span>
                        <div>
                          <p className="font-bold text-xs">{m.title}</p>
                          <p className="text-[11px] text-[#6d6887]">{m.desc}</p>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-[#C92D70]">{m.preview}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {studioPage === 'wallet' && (
              <div className="space-y-3">
                <div className="rounded-3xl bg-gradient-to-r from-[#ED5B91] to-[#C92D70] text-white p-4 space-y-2 shadow-md">
                  <p className="text-xs text-white/85 font-semibold">Wallet Balance (Preview)</p>
                  <p className="text-2xl font-extrabold">$1,248.50</p>
                  <button
                    onClick={() => setStudioPage('monetization')}
                    className="px-4 py-1.5 rounded-full bg-white text-[#C92D70] text-xs font-extrabold"
                  >
                    View Programmes →
                  </button>
                </div>
                <div className="rounded-3xl bg-white/85 border border-white p-4 space-y-2.5 shadow-sm">
                  {[
                    { label: 'Ad Revenue', amount: '+$580.00' },
                    { label: 'Gifts', amount: '+$210.00' },
                    { label: 'Subscriptions', amount: '+$320.50' },
                    { label: 'Brand Deals', amount: '+$138.00' },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#171525]">{row.label}</span>
                      <span className="text-[#C92D70]">{row.amount}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {studioPage === 'settings' && (
              <div className="rounded-3xl bg-white/85 border border-white p-4 space-y-3 shadow-sm">
                {[
                  { title: 'Account', sub: 'Edit profile, username, email' },
                  { title: 'Privacy & Security', sub: 'Control your privacy' },
                  { title: 'Notifications', sub: 'Manage alerts' },
                  { title: 'Appearance', sub: 'Pearl White & Signature Pink' },
                  { title: 'Language', sub: 'English' },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center justify-between py-2 border-b border-pink-100 last:border-none"
                  >
                    <div>
                      <p className="text-xs font-bold">{item.title}</p>
                      <p className="text-[11px] text-[#6d6887]">{item.sub}</p>
                    </div>
                    <span className="text-xs text-[#6d6887]">&gt;</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* ==================== HOME TAB ==================== */}
            {navTab === 'home' && (
              <div className="px-4 pt-3 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-[#ED5B91] to-[#C92D70] flex items-center justify-center text-white font-black text-xl shadow-sm">
                      D
                    </div>
                    <div>
                      <h1 className="text-lg font-extrabold tracking-tight leading-tight">
                        Discovery
                      </h1>
                      <p className="text-[11px] text-[#6d6887] font-medium">
                        Discover · Connect · Belong
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setStudioPage('ai')}
                      className="px-2.5 py-1.5 rounded-full bg-white/85 border border-white text-[11px] font-bold text-[#C92D70] shadow-sm"
                    >
                      ✨ AI
                    </button>
                    <button
                      onClick={() => setStudioPage('studio')}
                      className="px-2.5 py-1.5 rounded-full bg-white/85 border border-white text-[11px] font-bold text-[#171525] shadow-sm"
                    >
                      Studio
                    </button>
                    <button
                      onClick={() => setNavTab('profile')}
                      className="h-9 w-9 rounded-full overflow-hidden ring-2 ring-[#ED5B91]/60"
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
                          feedSubTab === tab
                            ? 'bg-gradient-to-r from-[#ED5B91] to-[#C92D70] text-white shadow-sm'
                            : 'bg-white/80 text-[#171525] border border-white'
                        }`}
                      >
                        {tab}
                      </button>
                    )
                  )}
                </div>

                {/* Stories */}
                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-0.5">
                  {STORIES.map((st) => (
                    <button
                      key={st.id}
                      onClick={() => (st.isCreate ? setCreateOpen(true) : setStudioPage('studio'))}
                      className="flex flex-col items-center gap-1 shrink-0"
                    >
                      {st.isCreate ? (
                        <div className="h-14 w-14 rounded-full bg-white/85 border border-dashed border-[#ED5B91] flex items-center justify-center text-2xl text-[#ED5B91] font-bold">
                          +
                        </div>
                      ) : (
                        <div className={`p-[2.5px] rounded-full bg-gradient-to-tr ${st.ring}`}>
                          <img
                            src={st.avatar}
                            alt={st.name}
                            className="h-[52px] w-[52px] rounded-full object-cover border-2 border-white"
                          />
                        </div>
                      )}
                      <span className="text-[11px] font-semibold">{st.name}</span>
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
                        className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white p-3.5 shadow-sm space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={STORIES[1].avatar}
                              alt={post.author}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                            <div>
                              <p className="font-bold text-sm">{post.author} ✔</p>
                              <p className="text-[11px] text-[#6d6887]">2h ago · Community</p>
                            </div>
                          </div>
                          <span className="text-xs text-[#6d6887]">•••</span>
                        </div>

                        <p className="text-sm whitespace-pre-line leading-snug">{post.content}</p>

                        {post.media_url && (
                          <div className="relative rounded-2xl overflow-hidden aspect-[4/4.2] bg-[#FCE7F1]">
                            <img
                              src={post.media_url}
                              alt={post.content}
                              className="h-full w-full object-cover"
                            />
                            {post.badge && (
                              <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-gradient-to-r from-[#ED5B91] to-[#C92D70] text-white text-xs font-bold">
                                {post.badge}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1 px-1 text-xs font-bold">
                          <div className="flex items-center gap-4">
                            <button
                              onClick={() => toggleLike(post.id)}
                              className={liked ? 'text-[#C92D70]' : 'text-[#171525]'}
                            >
                              {liked ? '♥' : '♡'} {formatCount(totalLikes)}
                            </button>
                            <span>💬 {formatCount(post.comments)}</span>
                            <span>➤ {formatCount(post.shares)}</span>
                          </div>
                          <button
                            onClick={() => toggleSave(post.id)}
                            className={saved ? 'text-[#C92D70]' : 'text-[#171525]'}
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
              <div className="px-4 pt-3 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-9 w-9 rounded-2xl bg-gradient-to-tr from-[#ED5B91] to-[#C92D70] flex items-center justify-center text-white font-black text-lg">
                      D
                    </div>
                    <h1 className="text-lg font-extrabold">Discovery</h1>
                  </div>
                  <button
                    onClick={() => setStudioPage('studio')}
                    className="px-3 py-1 rounded-full bg-[#FCE7F1] text-[#C92D70] text-xs font-extrabold"
                  >
                    Studio
                  </button>
                </div>

                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white/85 border border-white shadow-sm">
                  <span>🔍</span>
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search Discovery..."
                    className="w-full bg-transparent text-sm focus:outline-none placeholder:text-[#7d7896]"
                  />
                </div>

                {/* Discover AI Banner */}
                <div className="rounded-3xl bg-gradient-to-r from-[#283593] via-[#5e35b1] to-[#ED5B91] text-white p-4 flex items-center justify-between shadow-md">
                  <div className="space-y-1.5 max-w-[68%]">
                    <h2 className="text-base font-extrabold">Discover AI</h2>
                    <p className="text-xs text-white/85">Ask. Create. Explore.</p>
                    <button
                      onClick={() => setStudioPage('ai')}
                      className="mt-1 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#ED5B91] to-[#C92D70] text-xs font-bold shadow"
                    >
                      Chat Now →
                    </button>
                  </div>
                  <span className="text-4xl">🤖</span>
                </div>

                {/* Explore Topics */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold">Explore Topics</h3>
                    <span className="text-xs font-bold text-[#C92D70]">See all &gt;</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {TOPICS.map((topic) => (
                      <button
                        key={topic.title}
                        onClick={() => setSearchText(topic.title)}
                        className="relative h-24 rounded-2xl overflow-hidden text-left shadow-sm"
                      >
                        <img
                          src={topic.image}
                          alt={topic.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                        <div className="relative z-10 h-full p-3 flex flex-col justify-end text-white">
                          <p className="font-extrabold text-sm">{topic.title}</p>
                          <p className="text-[11px] text-white/80">{topic.subtitle}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Communities */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold">Communities</h3>
                    <span className="text-xs font-bold text-[#C92D70]">See all &gt;</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {COMMUNITIES.map((c) => (
                      <div key={c.name} className="relative h-24 rounded-2xl overflow-hidden shadow-sm">
                        <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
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
                        className="p-3 rounded-2xl bg-white/85 border border-white text-xs font-medium"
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
              <div className="px-4 pt-3 space-y-4">
                <div className="flex items-center justify-between">
                  <h1 className="text-xl font-extrabold">Messages</h1>
                  <button
                    onClick={() => setCreateOpen(true)}
                    className="px-3 py-1 rounded-full bg-white/85 border border-white text-xs font-bold"
                  >
                    + New
                  </button>
                </div>

                <div className="space-y-2.5">
                  {MESSAGES.map((msg) => (
                    <div
                      key={msg.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-white/85 border border-white shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={msg.avatar}
                          alt={msg.name}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-bold text-sm">{msg.name}</p>
                          <p className="text-xs text-[#6d6887]">{msg.preview}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-[11px] text-[#7d7896]">{msg.time}</span>
                        {msg.unread > 0 && (
                          <span className="h-5 w-5 rounded-full bg-[#ED5B91] text-white text-[10px] font-bold flex items-center justify-center">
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
                    onClick={() => setStudioPage('settings')}
                    className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/85 flex items-center justify-center shadow"
                  >
                    ⚙️
                  </button>
                </div>

                <div className="px-4 -mt-10 flex flex-col items-center text-center space-y-2">
                  <img
                    src={STORIES[1].avatar}
                    alt="Amara Okafor"
                    className="h-20 w-20 rounded-full object-cover border-4 border-white shadow"
                  />
                  <div>
                    <h1 className="text-lg font-extrabold">Amara Okafor ✔</h1>
                    <p className="text-xs text-[#6d6887]">@amara_okafor</p>
                  </div>

                  <div className="grid grid-cols-3 gap-6 py-1 w-full max-w-xs text-xs">
                    <div>
                      <p className="font-extrabold">248</p>
                      <p className="text-[#6d6887]">Following</p>
                    </div>
                    <div>
                      <p className="font-extrabold">1.2M</p>
                      <p className="text-[#6d6887]">Followers</p>
                    </div>
                    <div>
                      <p className="font-extrabold">362</p>
                      <p className="text-[#6d6887]">Likes</p>
                    </div>
                  </div>

                  <p className="text-xs">
                    Dream. Create. Inspire. 💕
                    <br />A global citizen 🌍
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => setStudioPage('studio')}
                      className="px-6 py-2 rounded-full bg-gradient-to-r from-[#ED5B91] to-[#C92D70] text-white text-xs font-bold shadow"
                    >
                      Creator Studio
                    </button>
                    <button
                      onClick={() => setCreateOpen(true)}
                      className="px-4 py-2 rounded-full bg-white/85 border border-white text-xs font-bold"
                    >
                      New Post
                    </button>
                  </div>

                  <div className="flex items-center justify-around w-full border-b border-black/10 pt-2 text-xs font-bold">
                    {(['Posts', 'Videos', 'Photos', 'Communities'] as ProfileTab[]).map((t) => (
                      <button
                        key={t}
                        onClick={() => setProfileTab(t)}
                        className={`pb-2 ${
                          profileTab === t
                            ? 'text-[#C92D70] border-b-2 border-[#ED5B91]'
                            : 'text-[#6d6887]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 w-full pt-1">
                    {posts.map((p) => (
                      <div key={p.id} className="aspect-square rounded-xl overflow-hidden bg-[#FCE7F1]">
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
        <nav className="fixed bottom-0 inset-x-0 z-40">
          <div className="max-w-md mx-auto bg-white/90 backdrop-blur-2xl border-t border-white px-4 py-2 flex items-center justify-between shadow-lg">
            <button
              onClick={() => {
                setStudioPage('none');
                setNavTab('home');
              }}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${
                studioPage === 'none' && navTab === 'home' ? 'text-[#C92D70]' : 'text-[#5b5675]'
              }`}
            >
              <span className="text-base">🏠</span>
              <span>Home</span>
            </button>

            <button
              onClick={() => {
                setStudioPage('none');
                setNavTab('discover');
              }}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${
                studioPage === 'none' && navTab === 'discover' ? 'text-[#C92D70]' : 'text-[#5b5675]'
              }`}
            >
              <span className="text-base">🧭</span>
              <span>Discover</span>
            </button>

            <button
              onClick={() => setCreateOpen(true)}
              className="-mt-5 h-12 w-12 rounded-full bg-gradient-to-tr from-[#ED5B91] to-[#C92D70] text-white text-2xl font-bold flex items-center justify-center shadow-md active:scale-95 transition"
              aria-label="Create Post"
            >
              +
            </button>

            <button
              onClick={() => {
                setStudioPage('none');
                setNavTab('inbox');
              }}
              className={`relative flex flex-col items-center gap-0.5 text-[11px] font-bold ${
                studioPage === 'none' && navTab === 'inbox' ? 'text-[#C92D70]' : 'text-[#5b5675]'
              }`}
            >
              <span className="text-base">💬</span>
              <span>Inbox</span>
              <span className="-top-1 right-0 absolute h-4 w-4 rounded-full bg-[#ED5B91] text-white text-[10px] font-bold flex items-center justify-center">
                5
              </span>
            </button>

            <button
              onClick={() => {
                setStudioPage('none');
                setNavTab('profile');
              }}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${
                studioPage === 'none' && navTab === 'profile' ? 'text-[#C92D70]' : 'text-[#5b5675]'
              }`}
            >
              <span className="text-base">👤</span>
              <span>Profile</span>
            </button>
          </div>
        </nav>

        {/* ==================== CREATE POST MODAL ==================== */}
        {createOpen && (
          <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end justify-center p-4">
            <form
              onSubmit={handlePublish}
              className="w-full max-w-md rounded-3xl bg-white p-5 space-y-3.5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-base">Create Post</h2>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="text-sm font-bold text-[#6d6887]"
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
                    className={`py-2 rounded-xl text-xs font-bold capitalize border ${
                      newType === t
                        ? 'bg-[#ED5B91] text-white border-[#ED5B91]'
                        : 'bg-[#FCE7F1]/60 text-[#171525] border-[#FCE7F1]'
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
                className="w-full rounded-2xl border border-pink-200 p-3 text-sm focus:outline-none focus:border-[#ED5B91]"
              />

              {newType !== 'text' && (
                <input
                  type="url"
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                  placeholder="Image URL (optional)"
                  className="w-full rounded-2xl border border-pink-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#ED5B91]"
                />
              )}

              {feedback && <p className="text-xs font-bold text-[#C92D70]">{feedback}</p>}

              <button
                type="submit"
                disabled={posting}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#ED5B91] to-[#C92D70] text-white font-bold text-sm shadow disabled:opacity-60"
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
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
