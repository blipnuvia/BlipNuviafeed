export type LiveVisibility = 'EVERYONE' | 'CONNECTIONS' | 'SELECTED_AUDIENCE';

export type LiveSessionStatus =
  | 'draft'
  | 'preparing'
  | 'live'
  | 'ended'
  | 'failed'
  | 'cancelled';

export type LiveGuestRole = 'guest' | 'cohost';

export type LiveGuestStatus =
  | 'requested'
  | 'invited'
  | 'approved'
  | 'declined'
  | 'active'
  | 'removed'
  | 'left';

export type LiveConsentType = 'live_recording' | 'replay_publication';
export type LiveConsentStatus = 'granted' | 'declined' | 'withdrawn';

export type LiveRestrictionType = 'comment_mute' | 'session_ban';

export type LiveReplayStatus =
  | 'processing'
  | 'private_draft'
  | 'published'
  | 'unpublished_consent_withdrawn'
  | 'failed'
  | 'deleted';

export type LiveReplayVisibility = 'PRIVATE' | LiveVisibility;

export interface LiveSession {
  id: string;
  host_id: string;
  title: string;
  description: string | null;
  category: string | null;
  visibility: LiveVisibility;
  status: LiveSessionStatus;
  streaming_provider: string;
  provider_room_name: string;
  thumbnail_path: string | null;
  recording_enabled: boolean;
  comments_enabled: boolean;
  questions_enabled: boolean;
  scheduled_for: string | null;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LiveGuest {
  id: string;
  session_id: string;
  user_id: string;
  role: LiveGuestRole;
  status: LiveGuestStatus;
  invited_by: string | null;
  requested_at: string;
  responded_at: string | null;
  joined_at: string | null;
  left_at: string | null;
  updated_at: string;
}

export interface LiveComment {
  id: string;
  session_id: string;
  user_id: string;
  body: string;
  status: 'visible' | 'hidden' | 'deleted';
  is_pinned: boolean;
  created_at: string;
}

export interface LiveQuestion {
  id: string;
  session_id: string;
  user_id: string;
  question: string;
  status: 'pending' | 'pinned' | 'answered' | 'hidden';
  is_pinned: boolean;
  answered_at: string | null;
  created_at: string;
}

export interface LivePollOption {
  key: string;
  label: string;
}

export interface LivePoll {
  id: string;
  session_id: string;
  created_by: string;
  question: string;
  options: LivePollOption[];
  status: 'open' | 'closed';
  closes_at: string | null;
  closed_at: string | null;
  created_at: string;
}

export interface LiveSessionAnalytics {
  session_id: string;
  peak_concurrent_viewers: number;
  total_views: number;
  unique_viewers: number;
  total_comments: number;
  total_reactions: number;
  total_questions: number;
  total_poll_votes: number;
  avg_watch_duration_seconds: number;
  new_followers: number;
  updated_at: string;
}

export interface LiveReplay {
  id: string;
  session_id: string;
  host_id: string;
  storage_path: string | null;
  status: LiveReplayStatus;
  visibility: LiveReplayVisibility;
  duration_seconds: number | null;
  thumbnail_path: string | null;
  consent_verified_at: string | null;
  published_at: string | null;
  unpublished_reason: string | null;
  created_at: string;
  updated_at: string;
}
