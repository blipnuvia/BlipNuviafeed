'use client';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type PickerTab = 'gifs' | 'stickers' | 'mine';

interface GifItem {
  id: string;
  title: string;
  type: 'gifs' | 'stickers';
  url: string;
  previewUrl: string;
}

interface CustomSticker {
  id: string;
  pack_id: string;
  title: string;
  sticker_type: 'static' | 'live';
  media_url: string;
  audio_url: string | null;
  overlay_text: string;
}

interface StickerPack {
  id: string;
  name: string;
}

export interface GifPickerSelectMeta {
  stickerType?: 'static' | 'live';
  audioUrl?: string | null;
  text?: string;
}

interface GifPickerProps {
  open: boolean;
  onSelect: (
    url: string,
    type: 'gifs' | 'stickers' | 'custom',
    meta?: GifPickerSelectMeta
  ) => void;
  onClose: () => void;
  defaultTab?: PickerTab;
  onOpenCreator?: () => void;
  refreshKey?: number;
}

export default function GifPicker({
  open,
  onSelect,
  onClose,
  defaultTab = 'gifs',
  onOpenCreator,
  refreshKey = 0,
}: GifPickerProps) {
  const [tab, setTab] = useState<PickerTab>(defaultTab);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<GifItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [packs, setPacks] = useState<StickerPack[]>([]);
  const [selectedPackId, setSelectedPackId] = useState<string>('all');
  const [customStickers, setCustomStickers] = useState<CustomSticker[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  // GIPHY search & trending
  useEffect(() => {
    if (!open || tab === 'mine') return;

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          type: tab,
          limit: '18',
        });
        if (query.trim()) {
          params.set('q', query.trim());
        }
        const res = await fetch(`/api/gifs?${params.toString()}`);
        const data = await res.json();
        setItems(Array.isArray(data.results) ? data.results : []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [open, tab, query]);

  // Supabase custom packs & stickers
  useEffect(() => {
    if (!open || tab !== 'mine') return;

    let active = true;
    (async () => {
      setLoading(true);
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active) return;

        if (!user) {
          setPacks([]);
          setCustomStickers([]);
          return;
        }

        const { data: packRows } = await supabase
          .from('sticker_packs')
          .select('id, name')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (!active) return;
        setPacks(packRows || []);

        let stickerQuery = supabase
          .from('stickers')
          .select('id, pack_id, title, sticker_type, media_url, audio_url, overlay_text')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (selectedPackId !== 'all') {
          stickerQuery = stickerQuery.eq('pack_id', selectedPackId);
        }

        const { data: stickerRows } = await stickerQuery;
        if (!active) return;
        setCustomStickers(stickerRows || []);
      } catch {
        if (active) setCustomStickers([]);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [open, tab, selectedPackId, refreshKey]);

  const toggleSound = (e: React.MouseEvent, sticker: CustomSticker) => {
    e.stopPropagation();
    if (!sticker.audio_url) return;

    if (playingId === sticker.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.onended = () => setPlayingId(null);
    }

    audioRef.current.src = sticker.audio_url;
    audioRef.current.play().catch(() => {});
    setPlayingId(sticker.id);
  };

  if (!open) return null;

  const filteredCustom = query.trim()
    ? customStickers.filter((s) =>
        `${s.title} ${s.overlay_text}`.toLowerCase().includes(query.trim().toLowerCase())
      )
    : customStickers;

  return (
    <div className="gif-picker-panel">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setTab('gifs')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
              tab === 'gifs'
                ? 'bg-[#FE7253] text-[#260607]'
                : 'bg-[#3A0A09] text-[#E8CFCB] border border-[#94635E]'
            }`}
          >
            GIFs
          </button>
          <button
            type="button"
            onClick={() => setTab('stickers')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
              tab === 'stickers'
                ? 'bg-[#FE7253] text-[#260607]'
                : 'bg-[#3A0A09] text-[#E8CFCB] border border-[#94635E]'
            }`}
          >
            Stickers
          </button>
          <button
            type="button"
            onClick={() => setTab('mine')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
              tab === 'mine'
                ? 'bg-[#FE7253] text-[#260607]'
                : 'bg-[#3A0A09] text-[#E8CFCB] border border-[#94635E]'
            }`}
          >
            My Stickers
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onOpenCreator && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCreator();
              }}
              className="text-xs font-semibold text-[#FFA82A]"
            >
              + Create
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-[#E8CFCB] hover:text-white"
          >
            Close
          </button>
        </div>
      </div>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={
          tab === 'mine'
            ? 'Filter your stickers...'
            : tab === 'stickers'
            ? 'Search stickers...'
            : 'Search GIFs...'
        }
        className="w-full px-3 py-1.5 rounded-lg bg-[#3A0A09] border border-[#94635E] text-sm text-white outline-none focus:border-[#FFA82A]"
      />

      {tab === 'mine' && (
        <div className="flex items-center gap-1.5 overflow-x-auto mt-2 pb-1">
          <button
            type="button"
            onClick={() => setSelectedPackId('all')}
            className={`shrink-0 px-2 py-0.5 rounded text-[11px] ${
              selectedPackId === 'all'
                ? 'bg-[#FFA82A] text-[#260607] font-semibold'
                : 'bg-[#3A0A09] text-[#E8CFCB] border border-[#94635E]'
            }`}
          >
            All Packs
          </button>
          {packs.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPackId(p.id)}
              className={`shrink-0 px-2 py-0.5 rounded text-[11px] ${
                selectedPackId === p.id
                  ? 'bg-[#FFA82A] text-[#260607] font-semibold'
                  : 'bg-[#3A0A09] text-[#E8CFCB] border border-[#94635E]'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p className="text-xs text-[#C9A09B] mt-3">
          Loading {tab === 'mine' ? 'your stickers' : tab === 'stickers' ? 'stickers' : 'GIFs'}...
        </p>
      ) : tab !== 'mine' ? (
        items.length === 0 ? (
          <p className="text-xs text-[#C9A09B] mt-3">
            No {tab === 'stickers' ? 'stickers' : 'GIFs'} found.
          </p>
        ) : (
          <div className="gif-picker-grid">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.url || item.previewUrl, tab);
                  onClose();
                }}
                className="gif-picker-tile"
                title={item.title}
              >
                <img
                  src={item.previewUrl || item.url}
                  alt={item.title}
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        )
      ) : filteredCustom.length === 0 ? (
        <p className="text-xs text-[#C9A09B] mt-3">
          No custom stickers yet. Tap <strong>+ Create</strong> to make a static, live, or audio sticker.
        </p>
      ) : (
        <div className="gif-picker-grid">
          {filteredCustom.map((s) => (
            <div
              key={s.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                onSelect(s.media_url, 'custom', {
                  stickerType: s.sticker_type,
                  audioUrl: s.audio_url,
                  text: s.overlay_text,
                });
                onClose();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(s.media_url, 'custom', {
                    stickerType: s.sticker_type,
                    audioUrl: s.audio_url,
                    text: s.overlay_text,
                  });
                  onClose();
                }
              }}
              className="gif-picker-tile relative cursor-pointer"
              title={s.title}
            >
              {s.sticker_type === 'live' ? (
                <video
                  src={s.media_url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : (
                <img
                  src={s.media_url}
                  alt={s.title}
                  loading="lazy"
                />
              )}

              {s.overlay_text && (
                <span className="pointer-events-none absolute bottom-1 inset-x-1 truncate text-center text-[10px] font-bold text-white drop-shadow">
                  {s.overlay_text}
                </span>
              )}

              {s.audio_url && (
                <button
                  type="button"
                  onClick={(e) => toggleSound(e, s)}
                  className="absolute top-1 right-1 rounded-full bg-black/80 px-1.5 py-0.5 text-[10px] text-[#FFA82A]"
                  title="Play or pause sticker audio"
                >
                  {playingId === s.id ? '⏸' : '🔊'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab !== 'mine' && (
        <div className="mt-2 text-right text-[10px] text-[#C9A09B]">
          Powered By GIPHY
        </div>
      )}
    </div>
  );
}
