import { NextResponse } from 'next/server';

export const maxDuration = 15;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || '').trim();

    if (!prompt) {
      return NextResponse.json({ error: 'Please enter a message.' }, { status: 400 });
    }

    const geminiKey =
      process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
    const openaiKey = process.env.OPENAI_API_KEY || '';

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);

    try {
      // Fast path 1: Gemini 2.5 Flash (sub-second responses)
      if (geminiKey) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are Discovery AI, a helpful, concise assistant inside the Discovery social and creator app. Keep replies clear, friendly, and practical.\n\nUser: ${prompt}`,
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
        const reply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        if (reply) {
          return NextResponse.json({ reply });
        }
      }

      // Fast path 2: OpenAI gpt-4o-mini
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
          }),
        });

        const data = await res.json();
        const reply = data?.choices?.[0]?.message?.content?.trim() || '';
        if (reply) {
          return NextResponse.json({ reply });
        }
      }

      return NextResponse.json(
        {
          error:
            'Add GEMINI_API_KEY (or OPENAI_API_KEY) in Vercel → Settings → Environment Variables, then redeploy.',
        },
        { status: 503 }
      );
    } finally {
      clearTimeout(timer);
    }
  } catch (err: unknown) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    return NextResponse.json(
      {
        error: isTimeout
          ? 'Discovery AI took too long to respond. Try a shorter prompt.'
          : 'Could not reach Discovery AI.',
      },
      { status: 500 }
    );
  }
}
