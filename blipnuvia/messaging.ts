import type { SupabaseClient } from '@supabase/supabase-js';

export async function startDirectConversation(
  supabase: SupabaseClient,
  creatorId: string,
  recipientId: string,
  isRequest = false
) {
  const { data: conversation, error: convError } = await supabase
    .from('conversations')
    .insert({ created_by: creatorId, is_request: isRequest })
    .select('id')
    .single();

  if (convError) throw convError;

  const { error: membersError } = await supabase
    .from('conversation_members')
    .insert([
      { conversation_id: conversation.id, user_id: creatorId, is_unread: false },
      { conversation_id: conversation.id, user_id: recipientId, is_unread: true },
    ]);

  if (membersError) throw membersError;
  return conversation.id as string;
}

export async function sendConversationMessage(
  supabase: SupabaseClient,
  params: {
    conversationId: string;
    senderId: string;
    recipientHandle: string;
    body: string;
    mediaPath?: string | null;
  }
) {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: params.conversationId,
      sender_id: params.senderId,
      recipient_handle: params.recipientHandle,
      body: params.body,
      media_url: params.mediaPath ?? null,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

