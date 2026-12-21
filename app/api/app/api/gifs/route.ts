import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const apiKey = process.env.GIPHY_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Missing GIPHY_API_KEY on server' },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim();
  const type = searchParams.get('type') === 'stickers' ? 'stickers' : 'gifs';
  const limit = Math.min(Number(searchParams.get('limit') || 18), 30);

  const endpoint = q
    ? `https://api.giphy.com/v1/${type}/search?api_key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(q)}&limit=${limit}&rating=pg-13`
    : `https://api.giphy.com/v1/${type}/trending?api_key=${encodeURIComponent(apiKey)}&limit=${limit}&rating=pg-13`;

  try {
    const res = await fetch(endpoint, { next: { revalidate: 60 } });
    if (!res.ok) {
      return NextResponse.json({ results: [] }, { status: res.status });
    }
    const json = await res.json();
    const results = (json.data || []).map((item: any) => ({
      id: item.id,
      title: item.title || (type === 'stickers' ? 'Sticker' : 'GIF'),
      type,
      url: item.images?.original?.url || item.images?.downsized_medium?.url || '',
      previewUrl:
        item.images?.fixed_width_small?.url ||
        item.images?.fixed_width?.url ||
        item.images?.original?.url ||
        '',
    }));
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] }, { status: 500 });
  }
}
