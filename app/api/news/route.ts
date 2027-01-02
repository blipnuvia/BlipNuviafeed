import { NextRequest, NextResponse } from 'next/server';

// The key stays on the server. Use the same variable name you already set on Vercel.
const KEY = process.env.CURRENTS_API_KEY;
const PAGE_SIZE = 20;
const MAX_PAGE = 180; // the provider's limit

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams;
  const category = query.get('category') || 'all';
  const q = (query.get('q') || '').slice(0, 100);
  const page = Math.min(MAX_PAGE, Math.max(1, Number(query.get('page')) || 1));
  const fresh = query.has('fresh');
  const fail = (error: string) => NextResponse.json({ news: [], hasMore: false, error });

  if (!KEY) return fail('News is not available right now.');

  const url = new URL(
    q || category !== 'all' || page > 1
      ? 'https://api.currentsapi.services/v1/search'
      : 'https://api.currentsapi.services/v1/latest-news',
  );
  url.searchParams.set('language', 'en');
  url.searchParams.set('page_size', String(PAGE_SIZE));
  url.searchParams.set('page_number', String(page));
  if (category !== 'all') url.searchParams.set('category', category);
  if (q) url.searchParams.set('keywords', q);

  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${KEY}` },
      // Share results for a minute to save your daily quota. Refresh skips this.
      ...(fresh ? { cache: 'no-store' as const } : { next: { revalidate: 60 } }),
    });
    const data = await res.json();
    if (!res.ok || data.status !== 'ok') return fail('News is busy right now. Try again shortly.');
    const news = data.news || [];
    return NextResponse.json({ news, hasMore: news.length === PAGE_SIZE && page < MAX_PAGE });
  } catch {
    return fail('News could not load. Try again shortly.');
  }
}
