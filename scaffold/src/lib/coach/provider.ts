/**
 * Pluggable LLM provider. Default: Anthropic Claude.
 * Keys live in env and are NEVER imported from a Client Component.
 */
import Anthropic from '@anthropic-ai/sdk';
import { COACH_SYSTEM_PROMPT } from './systemPrompt';

const MODEL = process.env.HEALTHMATE_COACH_MODEL ?? 'claude-sonnet-4-5';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface CoachTurn {
  role: 'user' | 'assistant';
  content: string;
}

export async function coachComplete(opts: {
  history: CoachTurn[];
  contextMessage: string;
  userMessage: string;
}): Promise<string> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return fallbackCoach(opts.userMessage);
  }

  const { history, contextMessage, userMessage } = opts;

  // Prepend the per-turn server context as a system extension.
  const systemBlocks = [
    { type: 'text' as const, text: COACH_SYSTEM_PROMPT },
    { type: 'text' as const, text: contextMessage },
  ];

  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 600,
    system: systemBlocks,
    messages: [
      ...history.map((t) => ({ role: t.role, content: t.content })),
      { role: 'user' as const, content: userMessage },
    ],
  });

  const text = res.content
    .filter((b) => b.type === 'text')
    .map((b) => (b as { type: 'text'; text: string }).text)
    .join('\n')
    .trim();

  return text;
}

/**
 * Rule-based fallback. Runs if the LLM call fails, the feature flag is off,
 * or we've exhausted retries. Covers the most common asks at a safe level.
 */
export function fallbackCoach(userMessage: string): string {
  const m = userMessage.toLowerCase();

  if (/breakfast/.test(m)) {
    return `A simple breakfast that fits the pattern: rolled oats with milk or natural yoghurt, topped with berries and a few walnuts. Or wholegrain toast with avocado and a poached egg. Want a quick list of ingredients?`;
  }
  if (/lunch/.test(m)) {
    return `An easy Mediterranean-style lunch: a wholegrain wrap with tinned tuna or chickpeas, lots of salad, and olive oil. Or leftover veg with brown rice and feta. Want me to base it on your pantry?`;
  }
  if (/dinner/.test(m)) {
    return `A health-focused dinner idea: grilled fish with roasted veg and a wholegrain side, or a lentil and veg curry with brown rice. Want a quick recipe?`;
  }
  if (/snack/.test(m)) {
    return `Good go-to snacks: a piece of fruit, a small handful of unsalted nuts, natural yoghurt with berries, or veg sticks with hummus.`;
  }
  if (/takeaway|takeout|eating out/.test(m)) {
    return `Out tonight? Aim for half the plate as veg or salad, a lean protein (chicken, fish, legumes, tofu), and ask for grilled rather than fried where you can. Water as your drink.`;
  }
  if (/exercise|walk|gym|strength/.test(m)) {
    return `Anything that gets you moving counts. A 30-minute brisk walk most days is a great anchor. Try to add two short strength sessions a week — bodyweight squats, push-ups, and a plank is plenty to start. Talk to your doctor before starting if you have any medical concerns.`;
  }
  if (/alcohol|drink|wine|beer/.test(m)) {
    return `For metabolic health, less alcohol is better, and none is safest. If cutting back feels hard, that's worth a chat with your GP — there is real support available, and it works.`;
  }
  if (/weight|lose/.test(m)) {
    return `Slow and steady — about 0.5 to 1 kg a week — is the gentler and more sustainable target. Small habit changes add up. Want help picking one habit for the week?`;
  }
  return `I'm here to help with everyday food and movement habits. Want a quick meal idea, a swap suggestion, or a small habit to focus on this week?`;
}
