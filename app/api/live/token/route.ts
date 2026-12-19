import { NextRequest, NextResponse } from 'next/server';
import { AccessToken } from 'livekit-server-sdk';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || '';
  const jwt = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!jwt) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const livekitApiKey = process.env.LIVEKIT_API_KEY;
  const livekitApiSecret = process.env.LIVEKIT_API_SECRET;
  const livekitUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;

  if (!supabaseUrl || !supabaseAnonKey || !livekitApiKey || !livekitApiSecret || !livekitUrl) {
    return NextResponse.json({ error: 'LIVE streaming is not configured on the server.' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
  if (!sessionId) {
    return NextResponse.json({ error: 'sessionId is required' }, { status: 400 });
  }

  // RLS enforces visibility, connections, selected audience, and session bans
  const { data: session, error: sessionError } = await supabase
    .from('live_sessions')
    .select('id, host_id, status, provider_room_name')
    .eq('id', sessionId)
    .single();

  if (sessionError || !session) {
    return NextResponse.json({ error: 'Live session not found or not accessible' }, { status: 404 });
  }

  if (!['preparing', 'live'].includes(session.status)) {
    return NextResponse.json({ error: 'Live session is not active' }, { status: 409 });
  }

  const isHost = session.host_id === user.id;

  let canPublish = isHost;
  let participantRole: 'host' | 'guest' | 'viewer' = isHost ? 'host' : 'viewer';

  if (!isHost) {
    const { data: guestRow } = await supabase
      .from('live_guests')
      .select('role, status')
      .eq('session_id', session.id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (guestRow && ['approved', 'active'].includes(guestRow.status)) {
      canPublish = true;
      participantRole = 'guest';
    }
  }

  const token = new AccessToken(livekitApiKey, livekitApiSecret, {
    identity: user.id,
    ttl: '2h',
    metadata: JSON.stringify({ role: participantRole, sessionId: session.id }),
  });

  token.addGrant({
    roomJoin: true,
    room: session.provider_room_name,
    canPublish,
    canSubscribe: true,
    canPublishData: true,
  });

  return NextResponse.json({
    token: await token.toJwt(),
    url: livekitUrl,
    role: participantRole,
    canPublish,
    roomName: session.provider_room_name,
  });
}

