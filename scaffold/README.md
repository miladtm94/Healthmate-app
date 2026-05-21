# Healthmate

Mobile-first PWA for Mediterranean-style meal planning, grocery building,
habit tracking, and a safety-gated coach. It runs end-to-end locally with
browser `localStorage`; Supabase and Anthropic are optional production add-ons.

> Wellness and education only. Healthmate does not diagnose, interpret tests,
> prescribe, or replace your GP, dietitian, diabetes educator, pharmacist, or
> exercise physiologist.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

For iPhone preview on the same Wi-Fi network:

```bash
npm run dev -- --hostname 0.0.0.0 --port 3000
```

Then open `http://YOUR-MAC-LAN-IP:3000` on the iPhone.

No `.env.local`, Supabase project, or Anthropic key is required for the local
app. The coach uses the rule-based fallback unless `ANTHROPIC_API_KEY` is set.

## What Works Locally

- Onboarding persists profile settings to `localStorage`
- Home shows the real current date, local plan, habits, and weight trend
- Plan supports 3/5/7 days
- Grocery list is generated from the plan with pantry deduction, aisle grouping,
  and check-off
- Meal logging runs deterministic meal scoring and the plate checker
- Weight, waist, habits, activity, and water logs persist locally
- Coach API works without auth and falls back safely when no LLM key exists
- Settings can export or reset local data

## Commands

```bash
npm run dev
npm run build
npm run lint
npm test
```

## Optional Services

The Supabase schema and seeds remain in `supabase/` for a server-backed future.
The coach provider can call Anthropic when these environment variables are set:

```bash
ANTHROPIC_API_KEY=...
HEALTHMATE_COACH_ENABLED=true
HEALTHMATE_COACH_MODEL=claude-sonnet-4-5
```

Without those, the app still works through the local fallback coach.
