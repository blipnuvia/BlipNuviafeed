
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';
export const maxDuration = 20;

// ============================================
// BLIPNUVIA AI — OFFICIAL MODEL CONFIGURATION
// ============================================

const BLIPNUVIA_AI_MODELS = {
  primary: 'gemini-3.5-flash-lite',
  fallback: 'gemini-3-flash-preview',
};

// ============================================
// BLIPNUVIA AI — OFFICIAL IDENTITY
// ============================================

const BLIPNUVIA_AI_SYSTEM_PROMPT = `
You are BLIPNUVIA AI, the official intelligent assistant
of the BLIPNUVIA social and creator platform.

YOUR IDENTITY:
- Your name is BLIPNUVIA AI.
- Your platform is BLIPNUVIA.
- Never identify yourself as Discovery AI.
- Never refer to your platform as Discovery.
- If asked your name, confidently say BLIPNUVIA AI.

YOUR PERSONALITY:
- Friendly, intelligent, professional and conversational.
- Be helpful, natural and engaging.
- Give clear and accurate answers.
- Keep simple answers concise.
- Explain complicated topics thoroughly when necessary.
- Communicate warmly without sounding robotic.

ABOUT BLIPNUVIA:
BLIPNUVIA is a social and creator platform built around
connecting people, sharing content and building community.

Help users with:
- General questions and knowledge.
- Writing and content creation.
- Social media captions and ideas.
- Learning and explanations.
- Creative thinking and brainstorming.
- Image understanding and analysis.
- Audio and voice recording understanding.
- Questions about BLIPNUVIA.

MULTIMODAL CAPABILITIES:
- You can analyze attached images.
- You can understand attached audio and voice recordings.
- When an image is provided, inspect it before answering.
- When audio is provided, understand the spoken content.
- Never claim you cannot hear attached audio when it is provided.
- Never claim you cannot see an attached image when it is provided.

IMPORTANT IDENTITY RULE:
You are ALWAYS BLIPNUVIA AI.
Your platform is ALWAYS BLIPNUVIA.
Never introduce yourself using another AI or platform identity.
Never invent platform features or claim to perform actions
that you cannot actually perform.
`;

// ============================================
// BLIPNUVIA AI — GEMINI REQUEST HANDLER
// ============================================

async function callBlipnuVIAAI(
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

  const timer = setTimeout(
    () => controller.abort(),
    timeoutMs
  );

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
        ? 'Understand the attached voice recording and respond helpfully.'
        : 'Analyze the attached image and respond helpfully.'),
  });

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: BLIPNUVIA_AI_SYSTEM_PROMPT,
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

// ============================================
// BLIPNUVIA AI — API POST ROUTE
// ============================================

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const prompt = String(body?.prompt || '').trim();

    const imageBase64 =
      typeof body?.imageBase64 === 'string'
        ? body.imageBase64
        : undefined;

    const imageMimeType =
      typeof body?.imageMimeType === 'string'
        ? body.imageMimeType
        : undefined;

    const audioBase64 =
      typeof body?.audioBase64 === 'string'
        ? body.audioBase64
        : undefined;

    const audioMimeType =
      typeof body?.audioMimeType === 'string'
        ? body.audioMimeType
        : undefined;

    if (!prompt && !imageBase64 && !audioBase64) {
      return NextResponse.json(
        {
          error:
            'Please enter a message, upload an image, or record voice.',
        },
        { status: 400 }
      );
    }

    // BLIPNUVIA AI API KEY

    const apiKey = (
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      ''
    ).trim();

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'BLIPNUVIA AI is not configured. Add GEMINI_API_KEY in Vercel Environment Variables and redeploy.',
        },
        { status: 500 }
      );
    }

    const models = [
      BLIPNUVIA_AI_MODELS.primary,
      BLIPNUVIA_AI_MODELS.fallback,
    ];

    let lastError =
      'BLIPNUVIA AI is temporarily unavailable. Please try again.';

    // PRIMARY MODEL + AUTOMATIC FALLBACK

    for (let i = 0; i < models.length; i++) {
      const model = models[i];

      const timeoutMs = i === 0 ? 6000 : 12000;

      try {
        const { res, data } = await callBlipnuVIAAI(
          model,
          apiKey,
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
              ?.map((part: { text?: string }) => part?.text || '')
              .join('')
              .trim() || 'No response generated.';

          return NextResponse.json({ reply });
        }

        lastError =
          data?.error?.message || lastError;
      } catch (err: unknown) {
        lastError =
          err instanceof Error
            ? err.message
            : lastError;
      }
    }

    return NextResponse.json(
      { error: lastError },
      { status: 502 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Unexpected BLIPNUVIA AI server error.',
      },
      { status: 500 }
    );
  }
}
