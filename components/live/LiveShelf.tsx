'use client';

import React, { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Radio, Users, Plus } from 'lucide-react';
import type { LiveSession } from '@/lib/live/types';
import { GoLiveModal } from './GoLiveModal';
import { LiveRoomOverlay } from './LiveRoomOverlay';

interface LiveShelfProps {
  supabase: SupabaseClient;
  currentUserId: string;
  getAccessToken: () => Promise<string | null>;
}

export function LiveShelf({
  supabase,
  currentUserId,
  getAccessToken,
}: LiveShelfProps) {
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [goLiveOpen, setGoLiveOpen] = useState(false);
  const [activeSession, setActiveSession] = useState<LiveSession | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadLiveSessions() {
      const { data } = await supabase
        .from('live_sessions')
        .select('*')
        .eq('status', 'live')
        .order('started_at', { ascending: false })
        .limit(20);

      if (mounted && data) {
        setSessions(data as LiveSession[]);
      }
    }

    void loadLiveSessions();

    const channel = supabase
      .channel('live_shelf_sessions')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'live_sessions' },
        (payload) => {
          const row = payload.new as LiveSession | undefined;
          const oldRow = payload.old as { id?: string } | undefined;

          setSessions((prev) => {
            const withoutOld = prev.filter(
              (s) => s.id !== row?.id && s.id !== oldRow?.id
            );
            if (row && row.status === 'live') {
              return [row, ...withoutOld];
            }
            return withoutOld;
          });

          if (row && activeSession?.id === row.id && row.status === 'ended') {
            setActiveSession(null);
          }
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      void supabase.removeChannel(channel);
    };
  }, [supabase, activeSession?.id]);

  return (
    <>
      <section className="mx-auto w-full max-w-3xl px-3 py-2.5">
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setGoLiveOpen(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-red-500"
          >
            <Plus size={14} />
            <Radio size={14} />
            Go LIVE
          </button>

          {sessions.length === 0 ? (
            <span className="text-xs text-[#6E8594]">
              No active LIVE streams right now.
            </span>
          ) : (
            sessions.map((session) => (
              <button
                key={session.id}
                type="button"
                onClick={() => setActiveSession(session)}
                className="flex shrink-0 items-center gap-2 rounded-full border border-[#00E5FF]/40 bg-[#071923] px-3.5 py-1.5 text-left text-xs text-white transition hover:border-[#00E5FF]"
              >
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                <span className="max-w-[160px] truncate font-bold">
                  {session.title}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[10px] text-[#00E5FF]">
                  <Users size={11} />
                  {session.visibility === 'EVERYONE'
                    ? 'Public'
                    : session.visibility === 'CONNECTIONS'
                      ? 'Circle'
                      : 'Invite'}
                </span>
              </button>
            ))
          )}
        </div>
      </section>

      {goLiveOpen && (
        <GoLiveModal
          supabase={supabase}
          currentUserId={currentUserId}
          onClose={() => setGoLiveOpen(false)}
          onSessionCreated={(created) => {
            setGoLiveOpen(false);
            setActiveSession(created);
          }}
        />
      )}

      {activeSession && (
        <LiveRoomOverlay
          supabase={supabase}
          currentUserId={currentUserId}
          session={activeSession}
          getAccessToken={getAccessToken}
          onClose={() => setActiveSession(null)}
        />
      )}
    </>
  );
}
