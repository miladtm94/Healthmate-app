import { NextRequest, NextResponse } from 'next/server';
import { checkInput, checkOutput } from '@/lib/coach/safety';
import { buildContextMessage, COACH_PROMPT_VERSION } from '@/lib/coach/systemPrompt';
import { coachComplete, fallbackCoach, type CoachTurn } from '@/lib/coach/provider';
import { z } from 'zod';

const Body = z.object({
  message: z.string().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      }),
    )
    .max(20)
    .default([]),
  profile: z
    .object({
      displayName: z.string().optional(),
      dietPattern: z.string().optional(),
      allergies: z.array(z.string()).optional(),
      intolerances: z.array(z.string()).optional(),
      dislikes: z.array(z.string()).optional(),
      flags: z.record(z.boolean()).optional(),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  const { message, history, profile } = parsed.data;

  const inputCheck = checkInput(message);
  if (!inputCheck.ok) {
    return NextResponse.json({
      reply: inputCheck.reply,
      gated: true,
      reason: inputCheck.kind,
      promptVersion: COACH_PROMPT_VERSION,
    });
  }

  const contextMessage = buildContextMessage({
    firstName: profile?.displayName,
    dietaryPattern: profile?.dietPattern,
    allergies: profile?.allergies,
    intolerances: profile?.intolerances,
    dislikes: profile?.dislikes,
    conditionsFlags: profile?.flags,
    localTime: new Date().toISOString(),
  });

  const llmEnabled =
    (process.env.HEALTHMATE_COACH_ENABLED ?? 'true') === 'true' &&
    Boolean(process.env.ANTHROPIC_API_KEY);

  let draft: string;
  if (!llmEnabled) {
    draft = fallbackCoach(message);
  } else {
    try {
      draft = await coachComplete({
        history: history as CoachTurn[],
        contextMessage,
        userMessage: message,
      });
    } catch (err) {
      console.error('coach LLM error', err);
      draft = fallbackCoach(message);
    }
  }

  const outCheck = checkOutput(draft);
  const finalReply = outCheck.ok ? draft : (outCheck.cleaned ?? fallbackCoach(message));

  return NextResponse.json({
    reply: finalReply,
    gated: false,
    promptVersion: COACH_PROMPT_VERSION,
    source: llmEnabled ? 'llm' : 'local_fallback',
  });
}
