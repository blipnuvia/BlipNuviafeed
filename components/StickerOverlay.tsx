'use client';

import { useRef, useState } from 'react';

export interface PlacedSticker {
  id: string;
  url: string;
  kind: 'image' | 'video';
  text?: string;
  audioUrl?: string | null;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

interface StickerOverlayProps {
  stickers: PlacedSticker[];
  onChange: (next: PlacedSticker[]) => void;
  editable?: boolean;
}

export default function StickerOverlay({
  stickers,
  onChange,
  editable = true,
}: StickerOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    sticker: PlacedSticker
  ) => {
    if (!editable || !containerRef.current) return;
    e.stopPropagation();
    setSelectedId(sticker.id);

    const rect = containerRef.current.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = sticker.x;
    const origY = sticker.y;

    const onMove = (moveEvent: PointerEvent) => {
      const dxPct = ((moveEvent.clientX - startX) / rect.width) * 100;
      const dyPct = ((moveEvent.clientY - startY) / rect.height) * 100;
      const nextX = Math.max(5, Math.min(95, origX + dxPct));
      const nextY = Math.max(5, Math.min(95, origY + dyPct));

      onChange(
        stickers.map((s) =>
          s.id === sticker.id ? { ...s, x: nextX, y: nextY } : s
        )
      );
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const updateSticker = (id: string, patch: Partial<PlacedSticker>) => {
    onChange(stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeSticker = (id: string) => {
    onChange(stickers.filter((s) => s.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const toggleAudio = (e: React.MouseEvent, sticker: PlacedSticker) => {
    e.stopPropagation();
    if (!sticker.audioUrl) return;

    if (playingAudioId === sticker.id) {
      audioRef.current?.pause();
      setPlayingAudioId(null);
      return;
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.onended = () => setPlayingAudioId(null);
    }
    audioRef.current.src = sticker.audioUrl;
    audioRef.current.play().catch(() => {});
    setPlayingAudioId(sticker.id);
  };

  return (
    <div
      ref={containerRef}
      onClick={() => setSelectedId(null)}
      className="pointer-events-auto absolute inset-0 overflow-hidden select-none"
    >
      {stickers.map((s) => {
        const isSelected = editable && selectedId === s.id;

        return (
          <div
            key={s.id}
            onPointerDown={(e) => handlePointerDown(e, s)}
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              transform: `translate(-50%, -50%) scale(${s.scale}) rotate(${s.rotation}deg)`,
              touchAction: 'none',
            }}
            className={`absolute cursor-grab active:cursor-grabbing ${
              isSelected ? 'ring-2 ring-[#00e5ff] rounded-xl' : ''
            }`}
          >
            <div className="relative w-28 h-28 flex items-center justify-center">
              {s.kind === 'video' ? (
                <video
                  src={s.url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-contain pointer-events-none"
                />
              ) : (
                <img
                  src={s.url}
                  alt={s.text || 'Sticker'}
                  className="w-full h-full object-contain pointer-events-none"
                />
              )}

              {s.text && (
                <div className="pointer-events-none absolute bottom-1 inset-x-1 text-center text-xs font-extrabold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  {s.text}
                </div>
              )}

              {s.audioUrl && (
                <button
                  type="button"
                  onClick={(e) => toggleAudio(e, s)}
                  className="absolute -top-2 -left-2 rounded-full bg-black/80 px-1.5 py-0.5 text-[11px] text-[#00e5ff] border border-[#00e5ff]/40"
                  title="Play/pause sticker sound"
                >
                  {playingAudioId === s.id ? '⏸' : '🔊'}
                </button>
              )}

              {isSelected && (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-black/90 px-2 py-0.5 border border-[#333333] text-[11px] text-white whitespace-nowrap"
                >
                  <button
                    type="button"
                    onClick={() => updateSticker(s.id, { scale: Math.max(0.5, s.scale - 0.15) })}
                    className="px-1 hover:text-[#00e5ff]"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSticker(s.id, { scale: Math.min(2.5, s.scale + 0.15) })}
                    className="px-1 hover:text-[#00e5ff]"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSticker(s.id, { rotation: (s.rotation + 15) % 360 })}
                    className="px-1 hover:text-[#00e5ff]"
                  >
                    ↻
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSticker(s.id)}
                    className="px-1 text-red-400 hover:text-red-300"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
