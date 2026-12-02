import { NextResponse } from 'next/server';

export const maxDuration = 15;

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

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);

    try {
      if (geminiKey) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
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

        const data = await res.json();

        if (!res.ok) {
          const apiMsg =
            data?.error?.message || `Gemini API error (${res.status}).`;
          return NextResponse.json({ reply: apiMsg });
        }

        const reply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';

        if (reply) {
          return NextResponse.json({ reply });
        }

        return NextResponse.json({
          reply: 'Gemini returned an empty response. Try asking again.',
        });
      }

      if (openaiKey) {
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

        const data = await res.json();

        if (!res.ok) {
          const apiMsg =
            data?.error?.message || `OpenAI API error (${res.status}).`;
          return NextResponse.json({ reply: apiMsg });
        }

        const reply = data?.choices?.[0]?.message?.content?.trim() || '';
        if (reply) {
          return NextResponse.json({ reply });
        }
      }
    } finally {
      clearTimeout(timer);
    }

    return NextResponse.json({
      reply:
        'Add GEMINI_API_KEY (or OPENAI_API_KEY) in Vercel → Settings → Environment Variables, then redeploy.',
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unexpected server error.';
    return NextResponse.json({ reply: `Error: ${message}` });
  }
}

