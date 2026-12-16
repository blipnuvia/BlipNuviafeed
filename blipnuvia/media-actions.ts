import type { SupabaseClient } from '@supabase/supabase-js';
import {
  BLIPNUVIA_BUCKETS,
  buildPublicMediaPath,
  buildPrivateSoundPath,
  buildMessageMediaPath,
} from './storage';

export async function uploadPublicMedia(
  supabase: SupabaseClient,
  userId: string,
  folder: 'avatars' | 'covers' | 'posts' | 'stories' | 'sound-covers',
  file: File
) {
  const path = buildPublicMediaPath(userId, folder, file.name);
  const { error } = await supabase.storage
    .from(BLIPNUVIA_BUCKETS.MEDIA)
    .upload(path, file, { cacheControl: '3600', upsert: false });

  if (error) throw error;

  const { data } = supabase.storage
    .from(BLIPNUVIA_BUCKETS.MEDIA)
    .getPublicUrl(path);

  return { path, publicUrl: data.publicUrl };
}

export async function uploadPrivateSound(
  supabase: SupabaseClient,
  creatorId: string,
  file: File
) {
  const storagePath = buildPrivateSoundPath(creatorId, file.name);
  const { error } = await supabase.storage
    .from(BLIPNUVIA_BUCKETS.SOUNDS_PRIVATE)
    .upload(storagePath, file, { cacheControl: '3600', upsert: false });

  if (error) throw error;
  return { storagePath };
}

export async function getSignedSoundUrl(
  supabase: SupabaseClient,
  storagePath: string,
  expiresInSeconds = 3600
) {
  const { data, error } = await supabase.storage
    .from(BLIPNUVIA_BUCKETS.SOUNDS_PRIVATE)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error) throw error;
  return data.signedUrl;
}

export async function uploadMessageMedia(
  supabase: SupabaseClient,
  conversationId: string,
  senderId: string,
  file: File
) {
  const storagePath = buildMessageMediaPath(conversationId, senderId, file.name);
  const { error } = await supabase.storage
    .from(BLIPNUVIA_BUCKETS.MESSAGE_MEDIA)
    .upload(storagePath, file, { cacheControl: '3600', upsert: false });

  if (error) throw error;
  return { storagePath };
}

export async function getSignedMessageMediaUrl(
  supabase: SupabaseClient,
  storagePath: string,
  expiresInSeconds = 3600
) {
  const { data, error } = await supabase.storage
    .from(BLIPNUVIA_BUCKETS.MESSAGE_MEDIA)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error) throw error;
  return data.signedUrl;
}

