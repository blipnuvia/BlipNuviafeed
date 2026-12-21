'use client';

import { useEffect, useState } from 'react';

type MediaType = 'gifs' | 'stickers';

interface GifItem {
  id: string;
  title: string;
  type: MediaType;
  url: string;
  previewUrl: string;
}

interface GifPickerProps {
  open: boolean;
  onSelect: (url: string, type: MediaType) => void;
  onClose: () => void;
  defaultTab?: MediaType;
}

export default function GifPicker({
  open,
  onSelect,
  onClose,
  defaultTab = 'gifs',
}: GifPickerProps) {
  const [tab, setTab] = useState<MediaType>(defaultTab);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<GifItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    if (!open) return;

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

  if (!open) return null;

  return (
    <div className="gif-picker-panel">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab('gifs')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
              tab === 'gifs'
                ? 'bg-[#00e5ff] text-black'
                : 'bg-[#111111] text-[#bdbdbd] border border-[#222222]'
            }`}
          >
            GIFs
          </button>
          <button
            type="button"
            onClick={() => setTab('stickers')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
              tab === 'stickers'
                ? 'bg-[#00e5ff] text-black'
                : 'bg-[#111111] text-[#bdbdbd] border border-[#222222]'
            }`}
          >
            Stickers
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="text-xs text-[#bdbdbd] hover:text-white"
        >
          Close
        </button>
      </div>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={tab === 'stickers' ? 'Search stickers...' : 'Search GIFs...'}
        className="w-full px-3 py-1.5 rounded-lg bg-[#111111] border border-[#222222] text-sm text-white outline-none focus:border-[#00e5ff]"
      />

      {loading ? (
        <p className="text-xs text-[#777777] mt-3">
          Loading {tab === 'stickers' ? 'stickers' : 'GIFs'}...
        </p>
      ) : items.length === 0 ? (
        <p className="text-xs text-[#777777] mt-3">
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
      )}

      <div className="mt-2 text-right text-[10px] text-[#777777]">
        Powered By GIPHY
      </div>
    </div>
  );
}
