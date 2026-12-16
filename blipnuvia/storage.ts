export const BLIPNUVIA_BUCKETS = {
  MEDIA: 'blipnuvia-media',
  SOUNDS_PRIVATE: 'blipnuvia-sounds-private',
  MESSAGE_MEDIA: 'blipnuvia-message-media',
} as const;

export function buildPublicMediaPath(
  userId: string,
  folder: 'avatars' | 'covers' | 'posts' | 'stories' | 'sound-covers',
  fileName: string
): string {
  const safeName = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  return `${userId}/${folder}/${safeName}`;
}

export function buildPrivateSoundPath(userId: string, fileName: string): string {
  const safeName = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  return `${userId}/sounds/${safeName}`;
}

export function buildMessageMediaPath(
  conversationId: string,
  senderId: string,
  fileName: string
): string {
  const safeName = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  return `${conversationId}/${senderId}/${safeName}`;
}
