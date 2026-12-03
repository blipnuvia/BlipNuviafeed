import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';
export const maxDuration = 20;

const SEARCH_MODELS = [
  'gemini-2.5-flash',
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = String(body?.query || '').trim();
    const tab = String(body?.tab || 'Top').trim();

    if (!query) {
      return NextResponse.json({ error: 'Search query is required.' }, { status: 400 });
    }

    const geminiKey = (
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      ''
    ).trim();

    if (!geminiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is missing in environment variables.' },
        { status: 500 }
      );
    }

    const prompt = `You are the universal search engine for DISCOVERY, a social discovery platform.
User search query: "${query}"
Active filter tab: "${tab}"

Search the live web and return a JSON object with this exact structure (no markdown fences, valid JSON only):
{
  "summary": "A concise, helpful 2-3 sentence overview answering or summarizing the topic for the user.",
  "relatedSearches": ["related query 1", "related query 2", "related query 3", "related query 4"],
  "items": [
    {
      "title": "Result headline or topic title",
      "snippet": "2 sentence engaging summary",
      "category": "Topic | Place | News | Guide | Opportunity",
      "source": "Source or domain name",
      "url": "https://..."
    }
  ]
}
Provide 4 to 6 diverse, up-to-date items relevant to "${query}".`;

    let lastError = 'Search is temporarily busy.';

    for (const model of SEARCH_MODELS) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
            geminiKey
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              tools: [{ google_search: {} }],
              generationConfig: {
                temperature: 0.4,
                maxOutputTokens: 800,
              },
            }),
          }
        );

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
          const rawText =
            data?.candidates?.[0]?.content?.parts
              ?.map((p: { text?: string }) => p?.text || '')
              .join('')
              .trim() || '';

          const cleaned = rawText
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/```$/i, '')
            .trim();

          try {
            const parsed = JSON.parse(cleaned);
            return NextResponse.json({
              summary: parsed.summary || '',
              relatedSearches: Array.isArray(parsed.relatedSearches)
                ? parsed.relatedSearches
                : [],
              items: Array.isArray(parsed.items) ? parsed.items : [],
            });
          } catch {
            return NextResponse.json({
              summary: rawText,
              relatedSearches: [],
              items: [],
            });
          }
        }

        lastError = data?.error?.message || lastError;
      } catch (err: unknown) {
        lastError = err instanceof Error ? err.message : lastError;
      }
    }

    return NextResponse.json({ error: lastError }, { status: 502 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unexpected search error.' },
      { status: 500 }
    );
  }
}
