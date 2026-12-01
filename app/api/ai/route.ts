import { NextResponse } from 'next/server';

const PREFERRED_MODELS = [
  'gemini-3.8-flash',
  'gemini-4-hydrogen',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function getDiscoveredModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data?.models) ? data.models : [];

    return list
      .filter(
        (m: { name?: string; supportedGenerationMethods?: string[] }) =>
          typeof m?.name === 'string' &&
          Array.isArray(m?.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent') &&
          /gemini/i.test(m.name)
      )
      .map((m: { name: string }) => m.name.replace(/^models\//, ''));
  } catch {
    return [];
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required.' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured on the server.' },
        { status: 500 }
      );
    }

    const discovered = await getDiscoveredModels(apiKey);
    const candidateModels = Array.from(new Set([...PREFERRED_MODELS, ...discovered]));

    let lastError = 'Gemini API request failed.';
    let lastStatus = 503;

    for (const model of candidateModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      for (let attempt = 0; attempt < 2; attempt++) {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: prompt }],
              },
            ],
          }),
        });

        const data = await response.json();

        if (response.ok) {
          const parts = data?.candidates?.[0]?.content?.parts;
          const reply = Array.isArray(parts)
            ? parts
                .map((part: { text?: string }) => part?.text || '')
                .join('')
                .trim()
            : '';

          if (reply) {
            return NextResponse.json({ reply, model });
          }

          lastError = 'Gemini returned an empty response.';
          lastStatus = 502;
          break;
        }

        lastError = data?.error?.message || 'Gemini API request failed.';
        lastStatus = response.status;

        const isNotFound =
          response.status === 404 || /not found|not supported/i.test(lastError);
        if (isNotFound) {
          break;
        }

        const isTemporaryOverload =
          response.status === 429 ||
          response.status === 503 ||
          /high demand|overloaded|unavailable|quota|rate/i.test(lastError);

        if (!isTemporaryOverload) {
          return NextResponse.json({ error: lastError }, { status: lastStatus });
        }

        if (attempt === 0) {
          await sleep(700);
        }
      }
    }

    return NextResponse.json({ error: lastError }, { status: lastStatus });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
