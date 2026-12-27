'use client';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface StickerPack {
  id: string;
  name: string;
}

interface StickerCreatorProps {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

export default function StickerCreator({
  open,
  onClose,
  onCreated,
}: StickerCreatorProps) {
  const [stickerType, setStickerType] = useState<'static' | 'live'>('static');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string>('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioPreview, setAudioPreview] = useState<string>('');
  const [overlayText, setOverlayText] = useState('');
  const [textColor, setTextColor] = useState('#ffffff');
  const [title, setTitle] = useState('');
  const [packs, setPacks] = useState<StickerPack[]>([]);
  const [selectedPackId, setSelectedPackId] = useState('');
  const [newPackName, setNewPackName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!open) return;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from('sticker_packs')
        .select('id, name')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (data) {
        setPacks(data);
        if (data.length > 0 && !selectedPackId) {
          setSelectedPackId(data[0].id);
        }
      }
    })();
  }, [open, selectedPackId]);

  if (!open) return null;

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const isVideo = file.type.startsWith('video/');
    setStickerType(isVideo ? 'live' : 'static');
    setMediaFile(file);
    setMediaPreview(URL.createObjectURL(file));
  };

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAudioFile(file);
    setAudioPreview(URL.createObjectURL(file));
  };

  const playPreviewAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  };

  const handleSave = async () => {
    setError('');
    if (!mediaFile) {
      setError('Please pick an image or short video first.');
      return;
    }

    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('Please sign in to create and save stickers.');
        setSaving(false);
        return;
      }

      let packId = selectedPackId;
      if (!packId || newPackName.trim()) {
        const packName = newPackName.trim() || 'My Stickers';
        const { data: newPack, error: packErr } = await supabase
          .from('sticker_packs')
          .insert({ user_id: user.id, name: packName })
          .select('id')
          .single();
        if (packErr || !newPack) throw new Error(packErr?.message || 'Failed to create pack');
        packId = newPack.id;
      }

      const ext = mediaFile.name.split('.').pop() || (stickerType === 'live' ? 'mp4' : 'png');
      const mediaPath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from('stickers')
        .upload(mediaPath, mediaFile, { contentType: mediaFile.type });
      if (uploadErr) throw new Error(uploadErr.message);

      const { data: mediaPub } = supabase.storage.from('stickers').getPublicUrl(mediaPath);

      let audioUrl: string | null = null;
      if (audioFile) {
        const aExt = audioFile.name.split('.').pop() || 'mp3';
        const audioPath = `${user.id}/audio-${Date.now()}.${aExt}`;
        const { error: aErr } = await supabase.storage
          .from('stickers')
          .upload(audioPath, audioFile, { contentType: audioFile.type });
        if (aErr) throw new Error(aErr.message);
        const { data: aPub } = supabase.storage.from('stickers').getPublicUrl(audioPath);
        audioUrl = aPub.publicUrl;
      }

      const { error: insertErr } = await supabase.from('stickers').insert({
        pack_id: packId,
        user_id: user.id,
        title: title.trim() || overlayText.trim() || 'Custom Sticker',
        sticker_type: stickerType,
        media_url: mediaPub.publicUrl,
        audio_url: audioUrl,
        overlay_text: overlayText.trim(),
      });
      if (insertErr) throw new Error(insertErr.message);

      setMediaFile(null);
      setMediaPreview('');
      setAudioFile(null);
      setAudioPreview('');
      setOverlayText('');
      setTitle('');
      setNewPackName('');
      onCreated?.();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Something went wrong while saving.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#260607] border border-[#94635E] p-4 text-white max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold">Create Sticker</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-[#E8CFCB] hover:text-white"
          >
            Close
          </button>
        </div>

        <div
          onClick={audioPreview ? playPreviewAudio : undefined}
          className="relative mx-auto mb-3 h-52 w-52 overflow-hidden rounded-2xl border border-[#94635E] bg-[#3A0A09] flex items-center justify-center cursor-pointer"
        >
          {mediaPreview ? (
            stickerType === 'live' ? (
              <video
                src={mediaPreview}
                autoPlay
                loop
                muted
                playsInline
                className="h-full w-full object-contain"
              />
            ) : (
              <img
                src={mediaPreview}
                alt="Sticker preview"
                className="h-full w-full object-contain"
              />
            )
          ) : (
            <span className="text-xs text-[#C9A09B] text-center px-4">
              Pick an image (static) or short video (live sticker)
            </span>
          )}

          {overlayText && (
            <div
              className="pointer-events-none absolute bottom-3 left-2 right-2 text-center font-extrabold text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
              style={{ color: textColor }}
            >
              {overlayText}
            </div>
          )}

          {audioPreview && (
            <div className="absolute top-2 right-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-[#FFA82A]">
              Tap for Sound
            </div>
          )}
        </div>

        {audioPreview && <audio ref={audioRef} src={audioPreview} />}

        <label className="block text-xs text-[#E8CFCB] mb-1">
          Image or Short Video (max 10s recommended)
        </label>
        <input
          type="file"
          accept="image/*,video/*"
          onChange={handleMediaChange}
          className="mb-3 block w-full text-xs text-[#E8CFCB] file:mr-3 file:rounded-lg file:border-0 file:bg-[#FE7253] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#260607]"
        />

        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={overlayText}
            onChange={(e) => setOverlayText(e.target.value)}
            placeholder="Add text or emoji on sticker..."
            className="flex-1 rounded-lg bg-[#3A0A09] border border-[#94635E] px-3 py-1.5 text-sm outline-none focus:border-[#FFA82A]"
          />
          <input
            type="color"
            value={textColor}
            onChange={(e) => setTextColor(e.target.value)}
            className="h-9 w-10 rounded bg-transparent border border-[#94635E]"
            title="Text color"
          />
        </div>

        <label className="block text-xs text-[#E8CFCB] mb-1">
          Optional Sound Clip (audio sticker)
        </label>
        <input
          type="file"
          accept="audio/*"
          onChange={handleAudioChange}
          className="mb-3 block w-full text-xs text-[#E8CFCB] file:mr-3 file:rounded-lg file:border-0 file:bg-[#67100C] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
        />

        <label className="block text-xs text-[#E8CFCB] mb-1">Sticker Pack</label>
        <select
          value={selectedPackId}
          onChange={(e) => setSelectedPackId(e.target.value)}
          className="mb-2 w-full rounded-lg bg-[#3A0A09] border border-[#94635E] px-3 py-1.5 text-sm outline-none"
        >
          <option value="">+ Create new pack below</option>
          {packs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={newPackName}
          onChange={(e) => setNewPackName(e.target.value)}
          placeholder="Or type a new pack name..."
          className="mb-3 w-full rounded-lg bg-[#3A0A09] border border-[#94635E] px-3 py-1.5 text-sm outline-none focus:border-[#FFA82A]"
        />

        {error && <p className="mb-2 text-xs text-red-400">{error}</p>}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="w-full rounded-xl bg-[#FE7253] py-2 text-sm font-bold text-[#260607] disabled:opacity-50"
        >
          {saving ? 'Saving Sticker...' : `Save ${stickerType === 'live' ? 'Live' : 'Static'} Sticker`}
        </button>
      </div>
    </div>
  );
}
