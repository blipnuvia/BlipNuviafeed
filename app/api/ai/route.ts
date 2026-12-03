import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';
export const maxDuration = 20;

const TEXT_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-2.5-flash',
];

const MULTIMODAL_MODELS = [
  'gemini-2.5-flash',
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
];

async function callGemini(
  model: string,
  apiKey: string,
  prompt: string,
  imageBase64?: string,
  imageMimeType?: string,
  audioBase64?: string,
  audioMimeType?: string,
  timeoutMs = 5000
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const parts: Array<Record<string, unknown>> = [];

  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: imageMimeType || 'image/jpeg',
        data: imageBase64,
      },
    });
  }

  if (audioBase64) {
    parts.push({
      inlineData: {
        mimeType: audioMimeType || 'audio/webm',
        data: audioBase64,
      },
    });
  }

  parts.push({
    text:
      prompt ||
      (audioBase64
        ? 'Transcribe or understand the spoken words in the attached voice recording and reply directly and helpfully.'
        : 'Analyze the attached image and reply briefly and helpfully.'),
  });

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: 'You are DISCOVERY AI, a fast, helpful, concise multimodal assistant inside the DISCOVERY social and creator platform. You CAN directly hear and understand attached voice recordings/audio and see attached images. Never claim you cannot listen to audio when audio is attached. Keep replies crisp and direct.',
              },
            ],
          },
          contents: [
            {
              role: 'user',
              parts,
            },
          ],
          generationConfig: {
            maxOutputTokens: 250,
            temperature: 0.6,
            thinkingConfig: {
              thinkingBudget: 0,
            },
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || '').trim();
    const imageBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64 : undefined;
    const imageMimeType =
      typeof body?.imageMimeType === 'string' ? body.imageMimeType : undefined;
    const audioBase64 = typeof body?.audioBase64 === 'string' ? body.audioBase64 : undefined;
    const audioMimeType =
      typeof body?.audioMimeType === 'string' ? body.audioMimeType : undefined;

    if (!prompt && !imageBase64 && !audioBase64) {
      return NextResponse.json(
        { error: 'Please enter a message, upload an image, or record voice.' },
        { status: 400 }
      );
    }

    const geminiKey = (
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      ''
    ).trim();

    if (!geminiKey) {
      return NextResponse.json({
        reply: 'Add GEMINI_API_KEY in Vercel → Settings → Environment Variables, then redeploy.',
      });
    }

    const models = audioBase64 || imageBase64 ? MULTIMODAL_MODELS : TEXT_MODELS;
    let lastError = 'Gemini is busy right now. Please try again in a moment.';

    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      const timeoutMs = i === 0 ? 6000 : 12000;
      try {
        const { res, data } = await callGemini(
          model,
          geminiKey,
          prompt,
          imageBase64,
          imageMimeType,
          audioBase64,
          audioMimeType,
          timeoutMs
        );

        if (res.ok) {
          const reply =
            data?.candidates?.[0]?.content?.parts
              ?.map((p: { text?: string }) => p?.text || '')
              .join('')
              .trim() || 'No response generated.';
          return NextResponse.json({ reply });
        }

        lastError = data?.error?.message || lastError;
      } catch (err: unknown) {
        lastError = err instanceof Error ? err.message : lastError;
      }
    }

    return NextResponse.json({ error: lastError }, { status: 502 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unexpected server error.' },
      { status: 500 }
    );
  }
}
