import { NextResponse } from 'next/server';

const MODELS = ['gemini-3.8-flash', 'gemini-3.8-flash-lite'];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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

    let lastError = 'Gemini API request failed.';
    let lastStatus = 503;

    for (const model of MODELS) {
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
            return NextResponse.json({ reply });
          }

          lastError = 'Gemini returned an empty response.';
          lastStatus = 502;
          break;
        }

        lastError = data?.error?.message || 'Gemini API request failed.';
        lastStatus = response.status;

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
