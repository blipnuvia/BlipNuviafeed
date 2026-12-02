import { NextResponse } from 'next/server';

export const maxDuration = 15;

const GEMINI_MODELS = [
  'gemini-2.5-flash',
  'gemini-3.8-flash',
  'gemini-2.0-flash',
];

async function callGemini(model: string, geminiKey: string, prompt: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 13000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are Discovery AI, a helpful, concise assistant inside the Discovery social and creator app.\n\nUser: ${prompt}`,
                },
              ],
            },
          ],
          generationConfig: {
            maxOutputTokens: 350,
            temperature: 0.7,
          },
        }),
      }
    );

    const data = await res.json().catch(() => ({}));
    return { res, data };
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || '').trim();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Please enter a message.' },
        { status: 400 }
      );
    }

    const geminiKey = (
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      ''
    ).trim();
    const openaiKey = (process.env.OPENAI_API_KEY || '').trim();

    if (!geminiKey && !openaiKey) {
      return NextResponse.json({
        reply:
          'Add GEMINI_API_KEY (or OPENAI_API_KEY) in Vercel → Settings → Environment Variables, then redeploy.',
      });
    }

    if (geminiKey) {
      let lastError = 'Gemini is busy right now. Please try again in a moment.';

      for (const model of GEMINI_MODELS) {
        try {
          const { res, data } = await callGemini(model, geminiKey, prompt);

          if (res.ok) {
            const reply =
              data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
            if (reply) {
              return NextResponse.json({ reply });
            }
          } else {
            lastError =
              data?.error?.message || `Gemini API error (${res.status}).`;
            // If overloaded or rate-limited, try the next model in the list
            if (res.status === 503 || res.status === 429 || res.status === 404) {
              continue;
            }
            return NextResponse.json({ reply: lastError });
          }
        } catch (err: unknown) {
          lastError =
            err instanceof Error && err.name === 'AbortError'
              ? 'The request took too long to respond. Please try again.'
              : err instanceof Error
                ? err.message
                : 'Network error contacting Gemini.';
        }
      }

      if (!openaiKey) {
        return NextResponse.json({ reply: lastError });
      }
    }

    if (openaiKey) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 13000);

      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiKey}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content:
                  'You are Discovery AI, a helpful, concise assistant inside the Discovery social and creator app.',
              },
              { role: 'user', content: prompt },
            ],
            max_tokens: 350,
            temperature: 0.7,
          }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          return NextResponse.json({
            reply: data?.error?.message || `OpenAI API error (${res.status}).`,
          });
        }

        const reply = data?.choices?.[0]?.message?.content?.trim() || '';
        if (reply) {
          return NextResponse.json({ reply });
        }
      } finally {
        clearTimeout(timer);
      }
    }

    return NextResponse.json({
      reply: 'No response was returned. Please try again.',
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unexpected server error.';
    return NextResponse.json({ reply: `Error: ${message}` });
  }
}
