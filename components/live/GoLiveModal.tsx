'use client';

import React, { useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { X, Radio, Globe, Users, Lock, Video } from 'lucide-react';
import type { LiveSession, LiveVisibility } from '@/lib/live/types';
import { createLiveSession } from '@/lib/live/client';

interface GoLiveModalProps {
  supabase: SupabaseClient;
  currentUserId: string;
  onClose: () => void;
  onSessionCreated: (session: LiveSession) => void;
}

export function GoLiveModal({
  supabase,
  currentUserId,
  onClose,
  onSessionCreated,
}: GoLiveModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<LiveVisibility>('EVERYONE');
  const [recordingEnabled, setRecordingEnabled] = useState(false);
  const [commentsEnabled, setCommentsEnabled] = useState(true);
  const [questionsEnabled, setQuestionsEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a title for your LIVE.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const session = await createLiveSession(supabase, {
        hostId: currentUserId,
        title: title.trim(),
        description: description.trim() || undefined,
        visibility,
        recordingEnabled,
        commentsEnabled,
        questionsEnabled,
      });
      onSessionCreated(session);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to start LIVE session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl border border-[#124D60] bg-[#071923] text-white sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#124D60] px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600">
              <Radio size={14} />
            </span>
            <h2 className="text-base font-extrabold">Go LIVE</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#B8C4CC] hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#B8C4CC]">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder="What are we talking about?"
              className="w-full rounded-xl border border-[#124D60] bg-[#03090D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#B8C4CC]">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Add a quick note for viewers..."
              className="w-full resize-none rounded-xl border border-[#124D60] bg-[#03090D] px-3.5 py-2 text-sm text-white outline-none focus:border-[#00E5FF]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#B8C4CC]">
              Audience
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'EVERYONE', label: 'Everyone', icon: Globe },
                  { id: 'CONNECTIONS', label: 'Connections', icon: Users },
                  { id: 'SELECTED_AUDIENCE', label: 'Selected', icon: Lock },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = visibility === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setVisibility(id)}
                    className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[11px] font-bold transition ${
                      active
                        ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]'
                        : 'border-[#124D60] bg-[#03090D] text-[#B8C4CC]'
                    }`}
                  >
                    <Icon size={15} />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl border border-[#124D60] bg-[#03090D] p-3">
            <label className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-[#B8C4CC]">
                <Video size={14} className="text-[#00E5FF]" /> Enable recording & consent
              </span>
              <input
                type="checkbox"
                checked={recordingEnabled}
                onChange={(e) => setRecordingEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#00E5FF]"
              />
            </label>
            <label className="flex items-center justify-between text-xs">
              <span className="text-[#B8C4CC]">Allow live comments</span>
              <input
                type="checkbox"
                checked={commentsEnabled}
                onChange={(e) => setCommentsEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#00E5FF]"
              />
            </label>
            <label className="flex items-center justify-between text-xs">
              <span className="text-[#B8C4CC]">Allow Q&A questions</span>
              <input
                type="checkbox"
                checked={questionsEnabled}
                onChange={(e) => setQuestionsEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#00E5FF]"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-red-600 py-3 text-sm font-extrabold text-white transition hover:bg-red-500 disabled:opacity-60"
          >
            <Radio size={16} />
            {loading ? 'Starting LIVE...' : 'Start LIVE Now'}
          </button>
        </form>
      </div>
    </div>
  );
}
