import { NextResponse } from 'next/server';

const CATEGORIES = ['all', 'sports', 'world', 'business'];

export async function GET(request: Request) {
  const key = process.env.CURRENTS_API_KEY;
  if (!key) {
    return NextResponse.json({ error: 'News is not set up yet.' }, { status: 503 });
  }

  const asked = new URL(request.url).searchParams.get('category') || 'all';
  const category = CATEGORIES.includes(asked) ? asked : 'all';

  const url = `https://api.currentsapi.services/v1/latest-news?language=en${
    category === 'all' ? '' : `&category=${category}`
  }`;

  try {
    const res = await fetch(url, {
      headers: { Authorization: key },
      next: { revalidate: 1800 },
    });

    if (!res.ok) throw new Error(String(res.status));

    const data = await res.json();
    return NextResponse.json({ news: data.news || [] });
  } catch {
    return NextResponse.json(
      { error: 'News could not load. Try again later.' },
      { status: 502 }
    );
  }
}
