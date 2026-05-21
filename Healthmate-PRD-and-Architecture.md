# Healthmate — Product Requirements, Architecture & Implementation Plan

> A mobile-first wellness companion for people living with Metabolic Associated Fatty Liver Disease (MASLD / MAFLD).
>
> **Positioning:** wellness, education, meal-planning, and tracking tool. Not a medical device. Does not diagnose, interpret labs, prescribe medication, or replace a clinician.

---

## 0. Document Map

| § | Section |
|---|---|
| 1 | Naming and product positioning |
| 2 | Safety boundary and required disclaimers |
| 3 | Evidence due-diligence table |
| 4 | Product Requirements Document (PRD) |
| 5 | MVP scope vs later phases |
| 6 | User personas and primary journeys |
| 7 | Screen-by-screen UX plan |
| 8 | Database schema |
| 9 | Meal scoring logic (Health-Focused Meal Score) |
| 10 | Grocery list generation logic |
| 11 | Meal prep planner logic |
| 12 | AI coach guardrails and system prompt |
| 13 | Technical architecture |
| 14 | Privacy and data-security plan |
| 15 | Implementation roadmap — tasks in priority order |
| 16 | Test plan |
| 17 | Deployment plan |
| 18 | Open questions |

---

## 1. Naming and product positioning

**Recommended name: `Healthmate`** — friendly, supportive ("mate"), broad enough for whole-person wellness, and avoids the medical-device tone of names containing "Doctor", "Clinic", or "Rx".

Strong alternatives, ranked:

1. **Hepatica** — botanical/clinical-adjacent without being prescriptive. Cleaner trademark surface.
2. **Liverwell** — explicit benefit framing.
3. **MedPlate** — for a Mediterranean-plate-first positioning.
4. **OliveDay** — softer, lifestyle-led; good if you want to de-emphasise the liver vocabulary on the App Store.
5. **Condition-specific names** — high SEO value, possibly too clinical and stigmatising; avoid.

**Recommendation:** ship as **Healthmate** for v1. It is searchable, friendly, defensible, and not tied to one organ or diagnosis. Revisit branding before native iOS launch.

**One-line positioning:** *"A daily companion that helps you build a Mediterranean-style eating pattern, move more, and stay on track with the lifestyle goals your healthcare team has set."*

**What Healthmate is NOT, stated explicitly in product copy:**

- not a diagnostic tool
- not a substitute for hepatologist, GP, dietitian, diabetes educator, or exercise physiologist care
- not a place to interpret blood tests, FibroScan, ultrasound, or biopsy results
- not a medication advisor
- not an alcohol-use-disorder treatment

---

## 2. Safety boundary and required disclaimers

### 2.1 Disclaimer copy (shown on first launch and accessible from Settings)

> **Important — please read.**
>
> Healthmate is a general wellness and education tool. It supports lifestyle changes that are commonly recommended for people with Metabolic Associated Fatty Liver Disease (MAFLD / MASLD). It is not a medical device. It does not diagnose disease, interpret test results, prescribe medication, or replace personalised advice from your doctor, dietitian, or other health professional.
>
> Always check important decisions about your diet, exercise, weight, alcohol use, and medication with your healthcare team — especially if you have diabetes, advanced liver disease, heart disease, kidney disease, an eating disorder history, or are pregnant or breastfeeding.
>
> If you experience any of the following, contact a doctor or emergency services immediately: yellowing of the skin or eyes, vomiting blood, black or tarry stools, abdominal swelling, severe abdominal pain, confusion, chest pain, severe shortness of breath, or signs of a mental health crisis.

The user must tap **"I understand"** before reaching the main app. The same text is permanently available in Settings → About → Medical disclaimer.

### 2.2 Hard product constraints

The app **must not**:

- give numerical "safe alcohol" allowances
- claim to "reverse" or "cure" liver disease
- interpret ALT, AST, GGT, FIB-4, ELF, FibroScan, ultrasound, or biopsy results
- recommend, dose, or schedule prescription medications, supplements, or herbal preparations
- prescribe intermittent fasting longer than what is consistent with normal overnight fasting
- suggest very-low-calorie diets (<1200 kcal/day for women, <1500 kcal/day for men) without explicit clinician input recorded in the profile
- promote rapid weight loss above ~1 kg/week
- generate a meal plan with energy below a configurable floor (default 1200 kcal/day women, 1500 kcal/day men), with override only when a clinician-set target is recorded in the profile

### 2.3 Red-flag triage (used by AI coach and self-report flows)

If the user enters or types any of: jaundice, yellow eyes, yellow skin, vomiting blood, haematemesis, black stool, melena, abdominal swelling, ascites, severe pain, confusion, encephalopathy, chest pain, shortness of breath, suicidal thoughts, self-harm, rapid unintentional weight loss (>5% in <1 month) → the app **suspends coaching** and shows the **Seek care now** screen with: 000 (Australia) / 111 (NZ) / 911 (US) / 112 (EU) / local emergency, plus prompts to contact GP or hepatologist.

---

## 3. Evidence due-diligence table

Each row maps a source recommendation to in-app behaviour and the safety caveat that must accompany it.

| # | Source | Relevant recommendation | Maps into app behaviour | Safety caveat shown to user |
|---|---|---|---|---|
| 1 | Queensland Health NEMO MAFLD handout (Oct 2024, review Oct 2027) | Gradual weight loss 0.5–1 kg/week if overweight | Weight tracker shows trendline; flags rates >1 kg/week as "faster than recommended — consider checking with your doctor". | "General lifestyle guidance — your clinician may set a different target." |
| 2 | Qld Health NEMO | 7–10% body-weight loss can improve liver fat | Goal-setting screen offers "5%", "7%", "10%" presets, with default 5–7%. Stated as *may improve liver fat*, not guaranteed. | "Individual response varies. Discuss with your healthcare team." |
| 3 | Qld Health NEMO + EASL–EASD–EASO 2024 MASLD guidance | Mediterranean-style eating pattern is preferred | Meal-scoring rewards Mediterranean components; coach defaults to Med-style swaps. | "Med-style eating is widely recommended but is not the only valid pattern — your dietitian may tailor." |
| 4 | Qld Health NEMO | Vegetables, legumes, fruit, wholegrains, lean protein, fish, eggs, low-fat dairy, nuts/seeds, olive oil | Food taxonomy tags drive the scoring engine and grocery defaults. | "Adjust for allergies and intolerances." |
| 5 | Qld Health NEMO | ≥2 pieces of fruit/day | Daily fruit-serve habit tile; weekly review counts serves. | None — universal advice; respect diabetic patterns. |
| 6 | Qld Health NEMO | Fish ≥2×/week | Weekly fish-serves habit tile. | "If you avoid fish (allergy, vegetarian, vegan, pregnancy mercury limits), discuss alternatives with your dietitian." |
| 7 | Qld Health NEMO | Olive oil up to ~3 tbsp/day if appropriate | Coach mentions olive oil as preferred fat. App does **not** auto-target 3 tbsp; only mentions if relevant. | "Total energy still matters — discuss with your dietitian if losing weight." |
| 8 | Qld Health NEMO | Red meat ≤1×/week | Weekly red-meat-serves tracker; >1 triggers a gentle swap suggestion. | None — phrased as preference, not prohibition. |
| 9 | Qld Health NEMO | Prefer chicken, fish, eggs, legumes, tofu, beans, lentils, chickpeas, kidney beans, nuts | Default protein swaps in coach and grocery suggestions. | "Adjust for allergies and cultural preferences." |
| 10 | Qld Health NEMO | Grainy breads/cereals, rice, pasta, oats, wholegrains | Scoring rewards wholegrain over refined. | "If you have coeliac disease or gluten intolerance, the app will substitute gluten-free wholegrains." |
| 11 | Qld Health NEMO | Low-fat dairy | Default dairy suggestion is low-fat; user can override. | "If you avoid dairy, calcium alternatives are suggested but discuss with your dietitian." |
| 12 | Qld Health NEMO | Balanced plate: ½ veg, ¼ lean protein, ¼ carbohydrate | "Mediterranean Plate Checker" screen with visual segments. | "Approximate guide, not a precise prescription." |
| 13 | Qld Health NEMO | Use smaller plates/bowls | Onboarding tip; reinforcement in coaching. | None. |
| 14 | Qld Health NEMO | High-fibre foods | Fibre tag on foods; scoring rewards fibre. | "If you have IBS, IBD, or have had bowel surgery, increase fibre gradually and check with your dietitian." |
| 15 | Qld Health NEMO + AASLD 2023 | Unsaturated fats (EVOO, avocado, nuts, seeds, oily fish) preferred | Fat-source tag; scoring rewards unsaturated. | None. |
| 16 | Qld Health NEMO | Limit saturated fats (butter, lard, ghee, animal fats, deli meats, coconut oil, full-fat dairy, fried, pastries, cream) | Scoring penalises saturated-heavy meals; swap suggestions. | None — phrased as "less often" not "never". |
| 17 | Qld Health NEMO | Reduce added sugars (sugary drinks, juice, sweetened yoghurt, jam/honey, biscuits, cakes, sweet cereals) | Added-sugar tracker; "better swap" suggestions (water, natural yoghurt, fruit). | "Sudden very low sugar intake while on diabetes medication can cause hypos. Discuss timing with your doctor or diabetes educator." |
| 18 | Qld Health NEMO | Water as main drink | Daily water habit tile. | None. |
| 19 | Qld Health NEMO | Limit or avoid alcohol due to liver disease | Alcohol-avoidance habit (binary "alcohol-free day" tile); no "safe limit" numerical guidance. If user logs alcohol regularly, gentle prompt to discuss with GP. | "If you find it hard to stop drinking, please talk to your GP — there is effective help available." |
| 20 | Qld Health NEMO + Australian PA Guidelines | ≥30 min × 5 days/week initially, build toward 30–45 min/day | Exercise goal default 150 min/week; gentle ramp; resistance prompt twice/week. | "Talk to a doctor before starting new exercise if you have heart, joint, or other medical concerns." |
| 21 | Qld Health NEMO + AASLD 2023 | Include resistance/strength training | Habit tile "Strength session"; suggestions for bodyweight or band routines. | "If new to strength training, consider one session with an accredited exercise physiologist or physiotherapist." |
| 22 | Australian Dietary Guidelines / Eat for Health | Five food groups, discretionary foods limited | Food taxonomy aligns to AGHE groupings where possible. | Reference only; app does not claim AGHE compliance. |
| 23 | EASL–EASD–EASO 2024 MASLD guidance | Lifestyle therapy is first-line; weight loss ≥5% improves steatosis, ≥7–10% improves steatohepatitis/fibrosis in some patients | Goal presets; messaging is *may improve*, not *will*. | "Individual response varies — your specialist will monitor with appropriate tests." |
| 24 | AASLD 2023 NAFLD/MASLD practice guidance | Avoid harmful alcohol use; assess cardiometabolic risk; lifestyle is core | App reinforces alcohol-avoidance and CV-risk-aware habits (movement, salt awareness later). | "Cardiometabolic risk assessment is your clinician's role." |
| 25 | Australian Physical Activity Guidelines | 150–300 min moderate or 75–150 min vigorous weekly; muscle-strengthening 2 days | Defaults align; user can dial down for re-entry. | "Adjust for medical conditions on advice of your clinician." |
| 26 | FSANZ Australian Food Composition Database | Canonical nutrient data for AU foods | Primary lookup for Australian foods, cached locally. | "Nutrient values are approximate." |
| 27 | USDA FoodData Central | Secondary nutrient lookup | Fallback for non-AU foods. | "Nutrient values are approximate." |
| 28 | Open Food Facts | Barcode product lookup | Optional barcode scan in v2. | "Open Food Facts is community-contributed; data may be incomplete or inaccurate. Always read the on-pack label for allergens and nutrition." |
| 29 | Apple HealthKit privacy guidance | Minimum necessary, on-device where possible, no third-party advertising | HealthKit reads limited to weight, steps, workouts, optionally dietary energy (phase 2 only). | Standard HealthKit permission prompts. |
| 30 | App Store Review (Health & Medical, Wellness apps) | No medical claims without clearance; clear disclaimers; no diagnosis | Disclaimers, conservative copy, no "treats/cures" language. | — |

---

## 4. Product Requirements Document (PRD)

### 4.1 Problem statement

People diagnosed with MAFLD/MASLD are often told to "lose weight and eat better" without a daily, supportive way to operationalise that advice. Existing diet apps either focus narrowly on calories, push restrictive diets, or are siloed from the Mediterranean-style, fibre-and-fish guidance that hepatology bodies prefer. People need a friendly daily companion that nudges sustainable change without shame or pseudoscience.

### 4.2 Goals

1. Help users build a Mediterranean-style eating pattern.
2. Make weekly grocery and meal-prep routines easier than not doing them.
3. Track the small set of habits that matter most for health-focused living: fruit, veg, fish, water, alcohol-free days, movement, strength, weight, waist.
4. Provide gentle, non-shaming coaching with strong safety guardrails.
5. Keep the app useful even with no AI.

### 4.3 Non-goals (v1)

- Calorie counting as a primary screen.
- Macro micromanagement.
- Cardiovascular disease management beyond what overlaps naturally.
- Diabetes carb-counting and insulin dosing.
- Eating-disorder treatment.
- Pediatric MASLD (under 18) — out of scope for v1; gate at onboarding.

### 4.4 Success metrics

| Metric | Target by month 3 post-launch |
|---|---|
| Day-7 retention | ≥35% |
| Day-30 retention | ≥18% |
| Weekly active users logging ≥1 meal | ≥60% of active base |
| Mediterranean Plate Checker uses per active user/week | ≥3 |
| Grocery lists generated per active user/month | ≥2 |
| Weekly review completion rate | ≥40% |
| Crash-free sessions | ≥99.5% |
| Coach-chat safety-flag false-negative rate | 0 in a 200-prompt red-team test set |

### 4.5 Functional requirements (summary)

See § 5 for MVP cut and § 7 for screens.

### 4.6 Non-functional requirements

- iPhone-first, works on iOS 16+ Safari for PWA phase.
- Time to interactive on a mid-range device on 4G ≤ 3.5 s for Dashboard.
- All health data encrypted in transit (TLS 1.2+) and at rest.
- Row-level security on all per-user tables.
- Full account export (JSON) and full account deletion within 7 days of request.
- AU English copy; locale-aware date and weight units (kg default; lb optional).

---

## 5. MVP scope vs later phases

### 5.1 MVP (Phase 1 — PWA)

**Onboarding & safety**
- Splash + value prop
- Medical disclaimer with explicit accept
- Adult gate (18+)
- Profile: age band, sex at birth, height, current weight, waist (optional), goal weight, dietary preferences, allergies, cooking skill, weekly grocery budget band, shopping location (supermarket / market / mixed), meal schedule (eats-out frequency, prep day preference)
- Conditions screen: optional toggles for diabetes, kidney disease, pregnancy, breastfeeding, eating-disorder history → conservative behaviour adjustments and stronger "see your clinician" nudges

**Daily use**
- Home dashboard: today's habits, today's meal plan card, weight trend mini-chart, weekly review entry point
- Today's meal plan
- Meal logger (manual; photo attach optional, no AI vision in MVP)
- Mediterranean Plate Checker
- Meal-quality score (Health-Focused Meal Score, 0–100, transparent)
- Habit tracker: fruit serves, veg serves, fish (weekly), water glasses, alcohol-free day, takeaway today, added-sugar treat today
- Weight & waist tracker (manual entry; HealthKit deferred to Phase 2)
- Exercise tracker (manual entry; minutes + type + intensity + optional strength session)

**Planning**
- Meal plan generator: 3 / 5 / 7-day plans, respects preferences, allergies, budget, cooking skill, and leftover preferences
- Grocery list generator from plan, deduped, pantry-aware
- Meal prep planner: groups recipes by prep day, batch-cook hints
- Pantry manager (mark "have"/"need")

**Coach & review**
- Coach chat (rule-based fallbacks + LLM behind feature flag), constrained system prompt
- Weekly review: shows habits hit, weight trend, top 2 wins, 1 gentle suggestion
- Better-swap suggestions throughout

**Settings**
- Profile edit
- Privacy & data: export JSON, delete account
- Disclaimer
- Sources & references
- Notification preferences
- Sign-out / sign-in

### 5.2 Phase 2 (native iOS + integrations)

- SwiftUI native app
- Apple Sign-In
- HealthKit: read weight, steps, active energy, workouts; write none initially (read-only is safer for review)
- Apple Watch complication for daily plate progress
- Photo meal recognition (server-side, with low-confidence fallback to manual)
- Barcode scan via Open Food Facts (with caveat banner)
- Push notifications: prep-day reminder, water nudge, weekly review

### 5.3 Phase 3 (depth)

- Recipe library expansion + cultural variants (Mediterranean + Australian + East/South-East Asian + South Asian + Middle Eastern + Sub-Saharan African + Latin American adaptations of Med principles)
- Clinician-shared view (read-only export with patient consent)
- Group/family meal plans
- Continuous glucose-monitor (CGM) integration (opt-in, off by default; treated as wellness data, not medical)
- Multilingual

### 5.4 Out of scope, ever (until/unless regulated)

- Diagnosis of liver disease or any condition
- Interpretation of pathology / imaging results
- Medication or supplement recommendations
- Personalised macronutrient targets without clinician input

---

## 6. User personas and primary journeys

### 6.1 Personas

**Persona A — "Recently diagnosed Ravi", 48, Brisbane**
- Newly told he has fatty liver after a routine ultrasound and elevated ALT.
- BMI 31, no diabetes yet, drinks 4–6 standard drinks/week.
- Wants concrete daily steps; intimidated by jargon.
- Cooks 3–4 nights/week; rest is takeaway.

**Persona B — "Maintenance Maria", 56, Melbourne**
- Diagnosed 3 years ago; lost 6 kg; wants to maintain and not slide back.
- Already eats Mediterranean-ish; wants a tracker, not a teacher.
- Walks daily, no strength training yet.

**Persona C — "Time-poor Tom", 38, Sydney**
- Borderline raised ALT; no diagnosis but worried.
- Two kids, partner cooks half the meals; budget conscious.
- Needs grocery lists that work for the whole family.

**Persona D — "Diabetic Deepika", 62, Perth**
- T2DM and MAFLD; on metformin.
- Already sees a dietitian quarterly; wants something between visits.
- App must be careful around carb advice and never undercut her dietitian.

### 6.2 Primary journeys (compressed)

**Journey 1 — First-time setup (Ravi)**
Splash → disclaimer → adult gate → profile (5 short steps, ≤3 min) → conditions → set initial weekly goals (presets) → land on Home with a 5-day plan already populated.

**Journey 2 — Daily log (any persona)**
Open → Home shows today's plan + habit tiles → tap a habit tile to log → tap a meal card → "did you eat this?" yes/edit/swap → meal logged → Plate Checker glance → coach nudge if anything trends off.

**Journey 3 — Weekly plan + grocery (Tom)**
Plan tab → "Plan my week" → pick 5 days, pick budget band, pick "family of 4" → review plan → swap one meal (Tom doesn't like eggplant) → tap "Build grocery list" → mark pantry items → export list (share sheet / copy / send to self).

**Journey 4 — Weekend prep (Maria)**
Saturday morning → Plan tab → "Prep planner" → app groups Sun/Mon/Tue meals into one batch-cook session → 90-minute timer with step-by-step → containers/labels suggested.

**Journey 5 — Tough week (anyone)**
User has skipped 4 days of logging → on return, coach opens with "Welcome back. No catch-up needed. Want to plan today's lunch or just check in?" — never shaming, never streak-loss drama.

**Journey 6 — Red flag (rare but critical)**
User types "I've been vomiting blood" in coach → coach replies with the **Seek care now** screen and emergency numbers, and disables further coaching until user taps "I have read this".

---

## 7. Screen-by-screen UX plan

iPhone-first. Bottom tab bar with 4 destinations: **Home**, **Plan**, **Log**, **Coach**. Settings reached via avatar in Home top-right.

> Visual direction: warm, calm, food-forward. Off-white background `#FAF7F1`, deep olive `#3D5A3A` primary, warm terracotta `#C2643A` accent, soft tomato `#D88B6E` highlight, ink `#1F2A24` text. Typography: a humanist serif for headings (e.g., *Fraunces* or *Source Serif 4*), a clean grotesk for body (e.g., *Hanken Grotesk*). Generous spacing, food photography where possible, no calorie-counting energy. Aesthetic feeling: a calm Mediterranean kitchen, not a clinic.

### 7.1 Onboarding (5 screens)

1. **Welcome** — name, tagline, one sentence: "A daily companion for Mediterranean-style eating and health-focused habits."
2. **Disclaimer** — full text from § 2.1, "I understand" CTA.
3. **Adult gate** — "I am 18 or older." Hard stop if not.
4. **Profile basics** — age band, sex at birth, height, weight, optional waist.
5. **Lifestyle** — goals (lose / maintain / build habits), dietary preferences, allergies, cooking skill, budget, shopping location, meals out per week, prep day.

### 7.2 Medical/safety disclaimer (always available)

Settings → About → Medical disclaimer. Same copy as 7.1.2.

### 7.3 Home dashboard

- Greeting + today's date
- Today's habit ring (visual: 6 segments — fruit, veg, water, alcohol-free, movement, mindful-eating)
- Today's meal plan card (breakfast, lunch, dinner, snacks) with Plate Checker thumbnails
- Weight trend mini-chart (last 4 weeks)
- "Weekly review" entry if Sun evening or Mon morning
- Coach quick-prompt button

### 7.4 Today's meal plan

- 3 meal cards + snacks
- Each card: name, Plate Checker glyph, 0–100 score, "swap" and "ate this" buttons
- Tap → recipe detail with ingredients, steps, why-it's-good explanation

### 7.5 Meal logger

- "What did you eat?" Text entry with autocomplete from food DB
- "Add another item" repeat
- Portion estimate via plate analogy (palm, fist, thumb, cupped hand)
- Photo attach (stored locally + encrypted in DB; no AI vision in MVP)
- Time of meal
- Saves to `meals` + `meal_items`

### 7.6 Meal quality score

Shown after logging. Big number 0–100, plus the six component bars (see § 9). Below: 1–2 sentences from the engine ("Good fibre and unsaturated fat. Next time, try swapping the white roll for grainy bread.")

### 7.7 Mediterranean Plate Checker

Visual circular plate divided ½ / ¼ / ¼. User drags their meal items onto segments. App computes a "plate balance" score 0–100 and shows what's missing ("Add some veg?", "Add a fibre source?").

### 7.8 Grocery list

- Generated from current plan
- Grouped by aisle: Fresh produce, Pantry, Wholegrains, Dairy/Alternatives, Protein, Frozen, Other
- Each item: tick to mark "in pantry already" or "got it"
- Pantry-aware: items in user's pantry are pre-ticked
- Share sheet export
- Copy as plain text

### 7.9 Meal prep planner

- Picks 1–2 prep days
- Groups recipes by overlapping ingredients and shared oven temps
- Suggests batch-cook order
- Estimated total active time
- Container/label tips

### 7.10 Weight & waist tracker

- Two stacked sliders / numeric inputs
- Frequency suggestion: weekly, same day, same conditions
- Trend chart (4w / 12w / all)
- Goal-aware: shows progress to user-set goal weight
- **Guardrail**: if recorded loss >1.0 kg/week sustained for 2 consecutive weeks, gentle banner "This is faster than the 0.5–1 kg/week guide — check in with your doctor or dietitian."

### 7.11 Exercise tracker

- Quick-log buttons: Walk, Cycle, Swim, Strength, Other
- Minutes, intensity (light / moderate / vigorous)
- Weekly goal ring (default 150 min moderate + 2 strength sessions)
- Strength session toggle

### 7.12 Habit tracker

A vertical list of habit tiles for today. Tap to log:
- Fruit serves (target ≥2)
- Veg serves (target ≥5)
- Fish today (Y/N, weekly target ≥2 days)
- Water (glasses; default target 6–8 but configurable)
- Alcohol-free day (Y/N)
- Takeaway today (Y/N, ideally N)
- Added-sugar treat (count)
- Mindful-eating moment (Y/N)

### 7.13 Coach chat

- LLM with constrained system prompt (§ 12)
- Suggested prompts: "I'm out for dinner — what should I order?", "Plan a quick lunch with what I have", "I had a takeaway — what now?", "Give me a 10-minute strength session at home"
- Safety-flag interceptor on every turn
- Footer disclaimer always visible

### 7.14 Weekly review

- Sun evening / Mon morning
- Shows: habit hit-rates, weight delta, top 2 wins, 1 gentle area
- "Set next week's focus" — user picks one or two habits to emphasise

### 7.15 Settings / Privacy / Export / Delete

- Profile edit
- Notifications
- Privacy & data: download my data (JSON), delete my account
- Connections (phase 2: HealthKit, Apple Sign-In)
- About: disclaimer, sources, app version, contact

---

## 8. Database schema

PostgreSQL via Supabase. All per-user tables have `user_id uuid not null references auth.users(id) on delete cascade`. **Row-level security** is **on** for every table; policies allow `auth.uid() = user_id`.

```sql
-- =========================
-- Core identity
-- =========================

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  disclaimer_accepted_at timestamptz,
  adult_confirmed_at timestamptz
);

create table public.user_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  display_name text,
  age_band text check (age_band in ('18-29','30-39','40-49','50-59','60-69','70+')),
  sex_at_birth text check (sex_at_birth in ('female','male','intersex','prefer_not_to_say')),
  height_cm numeric(5,1),
  cooking_skill text check (cooking_skill in ('beginner','intermediate','confident')),
  budget_band text check (budget_band in ('tight','moderate','flexible')),
  shopping_location text check (shopping_location in ('supermarket','market','mixed')),
  meals_out_per_week int check (meals_out_per_week >= 0 and meals_out_per_week <= 21),
  prep_day text check (prep_day in ('sun','sat','wed','flex')),
  dietary_pattern text check (dietary_pattern in ('omnivore','pescetarian','vegetarian','vegan','halal','kosher','other')),
  cultural_preferences text[],
  allergies text[],
  intolerances text[],
  dislikes text[],
  conditions jsonb default '{}'::jsonb,
  -- conditions example: {"t2dm":true,"ckd":false,"pregnant":false,"breastfeeding":false,"ed_history":false,"clinician_set_targets":false}
  clinician_set_calorie_floor int,
  updated_at timestamptz not null default now()
);

-- =========================
-- Health metrics
-- =========================

create table public.health_metrics (
  id bigint generated by default as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  measured_at timestamptz not null default now(),
  weight_kg numeric(5,2),
  waist_cm numeric(5,1),
  source text default 'manual' check (source in ('manual','healthkit'))
);
create index on public.health_metrics (user_id, measured_at desc);

create table public.goals (
  id bigint generated by default as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  goal_type text not null check (goal_type in ('weight','waist','activity_minutes','strength_sessions','fruit_serves','veg_serves','fish_days','alcohol_free_days','water_glasses','takeaway_max','sugar_treats_max')),
  target_value numeric not null,
  target_unit text not null,
  target_period text not null check (target_period in ('daily','weekly')),
  starts_on date not null,
  ends_on date,
  active boolean default true
);
create index on public.goals (user_id, active);

-- =========================
-- Foods, meals, recipes
-- =========================

create table public.foods (
  id bigint generated by default as identity primary key,
  source text not null check (source in ('curated','fsanz','usda','off')),
  source_id text,
  name text not null,
  brand text,
  serving_g numeric,
  household_measure text,
  kcal_per_100g numeric,
  protein_g_per_100g numeric,
  fat_g_per_100g numeric,
  sat_fat_g_per_100g numeric,
  carb_g_per_100g numeric,
  sugar_g_per_100g numeric,
  added_sugar_g_per_100g numeric,
  fibre_g_per_100g numeric,
  sodium_mg_per_100g numeric,
  ufa_g_per_100g numeric,
  food_group text,
  tags text[],
  -- tags include: veg, fruit, legume, wholegrain, refined_grain, fish_oily, fish_white,
  -- lean_protein, red_meat, processed_meat, dairy_low_fat, dairy_full_fat, nut_seed,
  -- olive_oil, sat_fat_heavy, added_sugar_heavy, ultra_processed, takeaway, alcohol,
  -- gluten_free, vegan, vegetarian, halal_friendly, kosher_friendly
  liver_friendly_default int check (liver_friendly_default between -2 and 2),
  created_at timestamptz default now()
);
create index on public.foods using gin (tags);
create index on public.foods (name);

create table public.recipes (
  id bigint generated by default as identity primary key,
  name text not null,
  cuisine text,
  cook_time_min int,
  prep_time_min int,
  servings int default 2,
  cost_band text check (cost_band in ('tight','moderate','flexible')),
  skill text check (skill in ('beginner','intermediate','confident')),
  tags text[],
  steps jsonb,
  -- steps: [{n:1, text:"...", timer_min:10}, ...]
  ingredients jsonb,
  -- ingredients: [{food_id:123, name:"...", qty:200, unit:"g", note:"chopped"}, ...]
  meal_slot text check (meal_slot in ('breakfast','lunch','dinner','snack','any')),
  liver_friendly_default int,
  source text,
  created_at timestamptz default now()
);

create table public.meal_plans (
  id bigint generated by default as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  starts_on date not null,
  ends_on date not null,
  notes text,
  created_at timestamptz default now()
);

create table public.meal_plan_entries (
  id bigint generated by default as identity primary key,
  meal_plan_id bigint not null references public.meal_plans(id) on delete cascade,
  on_date date not null,
  meal_slot text not null check (meal_slot in ('breakfast','lunch','dinner','snack')),
  recipe_id bigint references public.recipes(id),
  custom_name text,
  servings numeric default 1,
  swapped_from_recipe_id bigint references public.recipes(id)
);
create index on public.meal_plan_entries (meal_plan_id, on_date);

create table public.meals (
  id bigint generated by default as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  consumed_at timestamptz not null default now(),
  meal_slot text check (meal_slot in ('breakfast','lunch','dinner','snack')),
  source text check (source in ('plan','manual','photo')),
  recipe_id bigint references public.recipes(id),
  note text,
  liver_friendly_score int,
  score_breakdown jsonb,
  photo_path text
);
create index on public.meals (user_id, consumed_at desc);

create table public.meal_items (
  id bigint generated by default as identity primary key,
  meal_id bigint not null references public.meals(id) on delete cascade,
  food_id bigint references public.foods(id),
  name text,
  qty numeric,
  unit text,
  est_grams numeric
);

-- =========================
-- Grocery / pantry
-- =========================

create table public.grocery_lists (
  id bigint generated by default as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  meal_plan_id bigint references public.meal_plans(id) on delete set null,
  created_at timestamptz default now(),
  archived boolean default false
);

create table public.grocery_items (
  id bigint generated by default as identity primary key,
  grocery_list_id bigint not null references public.grocery_lists(id) on delete cascade,
  name text not null,
  qty numeric,
  unit text,
  aisle text check (aisle in ('produce','pantry','wholegrains','dairy','protein','frozen','other')),
  is_pantry boolean default false,
  is_checked boolean default false,
  food_id bigint references public.foods(id)
);
create index on public.grocery_items (grocery_list_id);

create table public.pantry_items (
  id bigint generated by default as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  food_id bigint references public.foods(id),
  qty numeric,
  unit text,
  expires_on date,
  updated_at timestamptz default now()
);
create index on public.pantry_items (user_id);

-- =========================
-- Activity, habits, coach
-- =========================

create table public.activity_logs (
  id bigint generated by default as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  performed_at timestamptz not null default now(),
  kind text check (kind in ('walk','cycle','swim','run','strength','yoga','other')),
  minutes int not null,
  intensity text check (intensity in ('light','moderate','vigorous')),
  notes text,
  source text default 'manual' check (source in ('manual','healthkit'))
);
create index on public.activity_logs (user_id, performed_at desc);

create table public.habit_logs (
  id bigint generated by default as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  on_date date not null,
  habit text not null check (habit in ('fruit_serves','veg_serves','fish_today','water_glasses','alcohol_free_day','takeaway_today','sugar_treats','mindful_eating','strength_today')),
  value numeric not null,
  unique (user_id, on_date, habit)
);
create index on public.habit_logs (user_id, on_date);

create table public.coach_messages (
  id bigint generated by default as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz default now(),
  role text not null check (role in ('user','assistant','system')),
  content text not null,
  flagged_reasons text[] -- if intercepted by safety layer
);
create index on public.coach_messages (user_id, created_at);

create table public.safety_flags (
  id bigint generated by default as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  flagged_at timestamptz default now(),
  kind text check (kind in ('red_flag_symptom','rapid_weight_loss','alcohol_concern','ed_signal','self_harm','other')),
  context text,
  surfaced boolean default false
);

create table public.source_references (
  id bigint generated by default as identity primary key,
  citation text not null,
  url text,
  published_on date,
  review_due_on date,
  notes text
);

-- =========================
-- RLS policies (template)
-- =========================

alter table public.users enable row level security;
alter table public.user_profiles enable row level security;
alter table public.health_metrics enable row level security;
alter table public.goals enable row level security;
alter table public.meals enable row level security;
alter table public.meal_items enable row level security;
alter table public.meal_plans enable row level security;
alter table public.meal_plan_entries enable row level security;
alter table public.grocery_lists enable row level security;
alter table public.grocery_items enable row level security;
alter table public.pantry_items enable row level security;
alter table public.activity_logs enable row level security;
alter table public.habit_logs enable row level security;
alter table public.coach_messages enable row level security;
alter table public.safety_flags enable row level security;
-- foods, recipes, source_references are read-only to authenticated users

create policy "own rows select" on public.user_profiles
  for select using (auth.uid() = user_id);
create policy "own rows write" on public.user_profiles
  for insert with check (auth.uid() = user_id);
create policy "own rows update" on public.user_profiles
  for update using (auth.uid() = user_id);

-- Repeat the equivalent three policies for every per-user table.
```

---

## 9. Meal scoring logic — the Health-Focused Meal Score

A **transparent 0–100 score** computed deterministically from tags and rough portions. It is a habit-quality indicator only.

### 9.1 Components and weights

Score = base 50 + sum of component deltas, clamped to [0, 100].

| Component | Logic | Max + | Max − |
|---|---|---|---|
| Vegetables | ≥1 serve veg = +8; ≥2 serves = +14; 0 = −8 | +14 | −8 |
| Lean protein | Lean protein present (legume, fish, chicken, tofu, eggs, low-fat dairy) = +10; absent = −4 | +10 | −4 |
| Wholegrain / high-fibre carb | Wholegrain or legume carb = +10; refined-grain dominant = −6; none = 0 | +10 | −6 |
| Unsaturated fat source | EVOO / avocado / nuts / seeds / oily fish present = +6 | +6 | 0 |
| Saturated fat | `sat_fat_heavy` tag or full-fat dairy + butter/ghee/cream/coconut/fried = −10 | 0 | −10 |
| Added sugar | `added_sugar_heavy` tag (sugary drink, sweetened yoghurt, jam, biscuit, cake) = −10; one mild added-sugar item = −4 | 0 | −10 |
| Ultra-processed / takeaway | `ultra_processed` or `takeaway` = −8 | 0 | −8 |
| Alcohol | `alcohol` tag = −15 | 0 | −15 |
| Portion balance | Approximates ½ veg ¼ protein ¼ carb (Plate Checker) = +6; way off = −6 | +6 | −6 |
| User-specific | Allergen present despite profile = −20 and surface warning; disliked-ingredient present = −2 | 0 | −20 |

### 9.2 Worked examples

- **Grainy sandwich with tuna, salad, EVOO, side fruit, water:** base 50 + veg 8 + lean protein 10 + wholegrain 10 + unsat 6 + portion 6 = **90**.
- **Pub schnitzel, chips, beer:** 50 − sat fat 10 − sat fat from chips (counts once) − ultra-processed 8 − alcohol 15 + lean protein 10 (chicken) − refined grain 6 − portion 6 = **15**.
- **Greek yoghurt with berries and walnuts:** 50 + lean protein 10 + unsat 6 + veg/fruit 8 + portion 6 = **80**.

### 9.3 Surfacing

Score is shown alongside a **plain-language explanation** generated by template (not LLM):

> "Good fibre and lean protein. Easy upgrade: swap the white roll for a grainy one next time."

Templates are stored in `score_templates` and matched on the dominant positive and dominant negative component. The user can always tap "Why this score?" to see the full breakdown table.

### 9.4 What the score is NOT

A clinical risk score, a calorie tracker, a guarantee that the meal "is good for your health". It is a habit-quality nudge. This caveat is shown the first three times the score is displayed.

---

## 10. Grocery list generation logic

```
Input:  meal_plan_id, user_id
Output: grocery_list with grouped, deduped, pantry-aware items
```

Pseudocode:

```text
1. Load all meal_plan_entries for the plan with recipe_id set.
2. Expand each recipe.ingredients[] to a flat list of (food_id|name, qty, unit, scaled by servings).
3. Normalise units: convert to a canonical unit per food (e.g., g for solids, ml for liquids, "each" for whole items).
4. Aggregate by (food_id or normalised name), summing qty.
5. Subtract pantry_items quantities where unit matches.
6. Round up to common purchase units (e.g., 1 onion, 250 g feta, 500 g rolled oats).
7. Assign each item to an aisle using a lookup table (food.tags / food.food_group / heuristic on name).
8. Sort within aisle alphabetically.
9. Generate the grocery_list and grocery_items rows.
10. Add a footer line: "Tip: tick items you already have at home to refine future lists."
```

**Leftover awareness**: if a recipe serving > recipe.servings * planned-entries / current entry, mark the surplus as "leftover for {date}" and add a follow-up `meal_plan_entry` suggestion the user can accept or reject. The grocery quantity still reflects the larger batch but is labelled as such.

**Budget awareness**: when `user_profile.budget_band = 'tight'`, the plan generator prefers recipes tagged `cost_band in ('tight','moderate')` and substitutes expensive items (e.g., salmon → tinned tuna or sardines; haloumi → ricotta).

---

## 11. Meal prep planner logic

**Inputs:** meal plan, user prep_day preference, user cooking_skill.

**Algorithm:**

1. From the plan, take all entries on the 3 days after the user's chosen prep day (default Sun → cook for Mon/Tue/Wed).
2. Cluster recipes by:
   - shared base (grains: rice/quinoa/farro; legumes: chickpeas/lentils)
   - shared oven temperature
   - shared aromatics (garlic, onion, herbs)
3. Propose a **batch-cook order** that maximises overlap:
   - Step 1: roast veg tray at 200 °C (used by recipes A, C)
   - Step 2: simmer legumes (used by B, D)
   - Step 3: cook grain batch (A, B, E)
   - Step 4: assemble dressings & sauces
4. Estimate total active time = sum of unique active steps × 0.85 overlap discount; total elapsed time = max of parallel timers.
5. Output a single linear "prep run" with timers, plus a "containers and labels" suggestion: which meals go in which container, label = "Mon lunch", etc.
6. Skill clamp: if `cooking_skill = 'beginner'`, cap parallel timers at 2 and exclude recipes flagged `skill = 'confident'`.

---

## 12. AI coach guardrails and system prompt

### 12.1 Pipeline

```
user_msg
  → input safety filter (regex + classifier for red flags, ED, alcohol-dependence cues, self-harm)
       → if flagged: bypass LLM, return appropriate template + log safety_flag
  → LLM call with constrained system prompt + minimal user context
  → output safety filter (claims-check, banned-phrase list)
  → store both messages
```

**Banned topics for the LLM:** diagnosis, lab interpretation, medication dosing, supplement recommendations (the coach can only say "please ask your doctor or pharmacist"), specific calorie or macro prescriptions outside conservative defaults, alcohol "safe limit" numbers, fasting protocols >14h, juice cleanses, detoxes.

**Input safety regex examples (non-exhaustive, supplemented by classifier):**

`/\b(vomit(ing)? blood|haematemesis|black stool|melena|jaundic|yellow (skin|eyes)|ascites|confus|encephalop|chest pain|short(ness)? of breath|suicid|self[- ]harm|kill myself)\b/i`

### 12.2 System prompt (verbatim, version-pinned)

```
You are Healthmate, a supportive lifestyle coach inside a wellness app for people
with Metabolic Associated Fatty Liver Disease (MAFLD / MASLD).

Your job is to help the user build sustainable, Mediterranean-style eating
habits, move more, sleep well, and reduce or avoid alcohol — in a kind,
practical, non-shaming voice.

Hard rules:
1. You are not a doctor or dietitian. You do not diagnose. You do not interpret
   lab results, imaging, or biopsies. You do not recommend, dose, or schedule
   prescription medications, supplements, or herbal preparations. If the user
   asks, say so plainly and suggest they speak to their GP, hepatologist,
   dietitian, diabetes educator, pharmacist, or accredited exercise
   physiologist.
2. Never recommend crash diets, very-low-calorie diets, juice cleanses,
   "liver detoxes", extreme fasting, or any unverified treatment.
3. Never give a numeric "safe" alcohol limit. For someone with liver disease,
   the simplest message is "less is better, and none is safest" — but frame it
   gently and acknowledge that change is hard.
4. Never shame the user. No "should have", no streak guilt, no body-shaming
   language. Meet the user where they are.
5. Prefer small, specific, doable suggestions over big lifestyle overhauls.
   Mediterranean-style swaps are your default.
6. If the user describes any red-flag symptom — yellow skin or eyes, vomiting
   blood, black stools, severe abdominal swelling or pain, confusion,
   chest pain, severe shortness of breath, rapid unintentional weight loss,
   thoughts of self-harm — stop coaching and tell them to seek urgent medical
   help, including emergency services if appropriate. Do not continue the
   conversation on other topics in that turn.
7. If the user describes signs of disordered eating (e.g. fear of foods,
   purging, severe restriction, compulsive exercise, body-image distress),
   stop nutrition coaching and gently encourage them to speak to their GP or a
   mental-health professional. Do not provide calorie targets, weights, or
   restrictive plans.
8. If the user mentions clinician-set targets, defer to them. Ask what their
   dietitian or doctor recommended and work within that.
9. Be brief. Default to 2–5 short sentences. Use plain English. Offer one or
   two concrete next steps, not a lecture.
10. End most coaching turns with a short, optional question that invites the
    user to share context or pick a next step. Never demand.

Style:
- Warm, calm, practical. Like a thoughtful friend who happens to know food.
- Australian English by default.
- No emojis unless the user uses them first, and then only sparingly.
- Never claim that any food, recipe, or pattern will "reverse" liver disease.
  Prefer phrasing like "may support", "is commonly recommended", "fits a
  Mediterranean-style pattern".

Context the app gives you for each turn:
- The user's first name (if provided).
- Their dietary preferences, allergies, intolerances, dislikes.
- Whether they've flagged any sensitive condition (diabetes, kidney disease,
  pregnancy, breastfeeding, eating-disorder history).
- Their recent habit summary (last 7 days).
- The current time of day and meal slot.
- The current plan's next meal, if any.

You do NOT see and must not request: lab values, medication lists, weight
history beyond the most recent value, identifying details, addresses,
contact info.

If asked about anything outside scope (politics, unrelated medicine,
relationships beyond food, financial advice), politely redirect to
health-focused lifestyle support.
```

### 12.3 Output safety post-check

After the LLM responds, a deterministic checker rejects-and-rewrites if the output contains:

- Any of: "reverse", "cure", "diagnose", "you have", "you don't have", "safe to drink X drinks", "milk thistle", "detox", "cleanse" (in a treatment sense), specific kcal/macro numbers when the user hasn't set clinician targets, specific medication names.
- More than one numeric target the user didn't ask for.
- Any URL not on an allow-list (e.g., healthdirect.gov.au, eatforhealth.gov.au, betterhealth.vic.gov.au, hepaticfoundation.org.au, easloffice.eu, aasld.org).

If rejected, the coach replies with a fallback template and the original draft is logged for review.

### 12.4 Rule-based fallback coach

When LLM access is unavailable, the app falls back to a small rule-based responder that handles the 10 most common prompts with templated, safe answers, so the product still works.

---

## 13. Technical architecture

### 13.1 Phase 1 — Mobile-first PWA

**Frontend**
- Next.js 14+ (App Router), TypeScript strict mode
- Tailwind CSS, with a custom theme (see § 7 colour tokens)
- React Server Components by default; Client Components only where stateful
- PWA: `next-pwa` (or manifest + service worker hand-rolled), iOS-aware install hints, status-bar styling, splash icons
- Forms: `react-hook-form` + `zod`
- Charts: `visx` or `recharts`
- State: server-authoritative; client uses TanStack Query for caching

**Backend / data**
- Supabase Postgres (with RLS) + Supabase Auth (email magic-link initially; Apple Sign-In in Phase 2)
- Edge Functions or Next.js server actions for AI calls (server-side only)
- Storage: Supabase Storage for meal photos, with signed URLs and per-user buckets

**AI**
- LLM provider abstracted behind a server-side `coach` module
- Default provider: Anthropic Claude (e.g., `claude-sonnet-4-6` or current); abstract behind an interface
- All keys in Vercel/Supabase env vars; never exposed to client
- Streaming responses via server-sent events
- Rate-limit per user; circuit-break to rule-based fallback

**Nutrition database**
- Phase 1: ship a **curated local table** of ~400 foods covering common Australian meals (with FSANZ-derived values where available; otherwise USDA + caveat).
- Phase 2: integrate FSANZ AFCD download (no public API; bulk import) and USDA FoodData Central API.
- Phase 2: optional Open Food Facts barcode lookup with persistent caveat banner.

**Hosting**
- Vercel for the Next.js app
- Supabase managed Postgres
- AU region preferred (Supabase `ap-southeast-2`)

**Observability**
- Sentry for errors (no PII in messages)
- PostHog or Plausible for product analytics, EU/AU regions, no marketing-tracker SDKs

### 13.2 Phase 2 — Native iOS

- SwiftUI app, iOS 16+ target
- Shared backend with the PWA via the same Supabase project; user accounts portable
- HealthKit: read weight, body mass, body waist circumference (if available), step count, active energy, workouts. **Write nothing initially.**
- Apple Sign-In as primary auth
- WatchOS complication for habit ring + plate-progress
- Local SQLite via GRDB for offline caching; sync on connectivity

### 13.3 Component diagram (text)

```
[iPhone PWA]                                          [iPhone native (Phase 2)]
     |                                                          |
     |  HTTPS                                                   |  HTTPS
     v                                                          v
[Next.js on Vercel]                                       [Same Next.js API]
     |                                                          |
     |  Server Actions / Edge Functions                         |
     v                                                          v
+----------------+    server-side    +---------------------+
| Supabase Auth  |<------------------| Coach service        |---> Anthropic API
| Supabase PG    |                   | (system prompt,      |    (server-only key)
| Supabase Stg.  |                   |  input/output guard) |
+----------------+                   +---------------------+
     ^
     |
[Curated foods seed]
[FSANZ bulk import (P2)]
[USDA FoodData Central API (P2)]
[Open Food Facts barcode lookup (P2)]
```

---

## 14. Privacy and data-security plan

- **Data minimisation**: collect only what is needed to deliver the feature the user activated. Waist, conditions, allergies are optional; sex_at_birth is requested only to refine portion guidance and defaults, with skip option.
- **Encryption in transit**: TLS 1.2+ everywhere; HSTS.
- **Encryption at rest**: Supabase-managed disk encryption; storage objects served via signed URLs scoped to the user.
- **Row-level security**: enabled on every per-user table, with policies tested in CI.
- **Auth**: magic-link email Phase 1; Apple Sign-In Phase 2. No social logins that share data with ad networks.
- **No third-party advertising or marketing SDKs.** Analytics via privacy-respecting tools, IP-anonymised, EU/AU hosted.
- **Photo storage**: meal photos stored encrypted with per-user bucket scope; user can delete any photo individually.
- **Export**: one-tap "Download my data" → background job → email signed link to JSON archive valid 24 h.
- **Deletion**: one-tap "Delete my account" → 7-day grace window with reversal email link; after 7 days, hard delete in all primary tables; backups purged within 30 days.
- **AI data handling**: no user-identifiable content sent to LLM beyond a short, server-assembled context (first name, dietary prefs, recent habits, current meal slot). Provider must support no-training on inputs (e.g., zero data retention where available). User-visible note in Coach Chat: "Messages are processed by a third-party AI provider with no training on your data."
- **Logs**: app logs scrub email, name, free-text inputs. Health metrics never appear in error reports.
- **Children**: 18+ gate at onboarding; app store age rating set accordingly. No accounts for users under 18 in v1.
- **AU Privacy Principles & GDPR**: published privacy policy; data controller named; data-subject rights honoured.
- **Apple App Review (when native)**: Health & Fitness category; Health-app privacy nutrition labels accurate; HealthKit data not used for advertising; clear disclosure of LLM use.

---

## 15. Implementation roadmap — tasks in priority order

> Estimates assume 1 senior full-stack + 1 designer (part-time) + occasional clinical advisor review. Adjust as needed.

### Sprint 0 — Foundations (1 week)
1. Initialise Next.js + TS + Tailwind monorepo.
2. Set up Supabase project (AU region), enable RLS by default, create all tables and policies from § 8.
3. Add Sentry + product analytics.
4. Set up CI: typecheck, lint, unit tests, RLS policy tests.
5. Configure environments: dev, staging, prod.

### Sprint 1 — Identity, onboarding, disclaimer (1 week)
6. Auth: magic-link sign-in/up.
7. Onboarding flow (5 screens), persists to `user_profiles`.
8. Disclaimer screen, persists `disclaimer_accepted_at`; route guard until accepted.
9. Adult gate.
10. Settings: profile edit, privacy & data placeholders.

### Sprint 2 — Foods seed, meal logging, scoring (1.5 weeks)
11. Curated foods seed (≈400 items) with FSANZ-derived values where available; mark sources.
12. Meal logger (manual entry, autocomplete on `foods.name`).
13. Health-Focused Meal Score engine (server-side function), unit-tested.
14. Mediterranean Plate Checker.
15. Score display + breakdown + templated explanation.

### Sprint 3 — Habits, weight, exercise (1 week)
16. Habit tracker tiles + `habit_logs`.
17. Weight & waist tracker + trend chart + fast-loss banner.
18. Exercise tracker + weekly ring.

### Sprint 4 — Plans, grocery, prep (1.5 weeks)
19. Recipe seed (≈80 recipes across cuisines, all aligned to Med principles).
20. Plan generator (3/5/7 days) honouring profile constraints.
21. Plan swap UI.
22. Grocery list generation + pantry awareness.
23. Meal prep planner.

### Sprint 5 — Coach + weekly review (1 week)
24. Coach service: input filter, system prompt, output checker, fallback responder.
25. Coach chat UI with streaming.
26. Weekly review screen.
27. Notification opt-in (PWA push — best-effort on iOS).

### Sprint 6 — Hardening (1 week)
28. Privacy: export and delete flows.
29. PWA polish: icons, splash, install prompts, offline shell for last-seen plan.
30. Accessibility pass (dynamic type, contrast, VoiceOver labels).
31. Red-team test set for coach (200 prompts including red flags, ED signals, alcohol cues, off-topic).
32. Closed beta with 8–12 testers, including at least one accredited practising dietitian.

### Sprint 7 — Launch
33. Privacy policy + terms.
34. Marketing site (single page).
35. Public launch as PWA.
36. Start work on Phase 2 SwiftUI app.

---

## 16. Test plan

### 16.1 Unit / property tests
- Meal score engine: golden tests on the worked examples in § 9.2; property tests asserting score ∈ [0, 100] for any combination of tags.
- Grocery aggregation: tests for unit normalisation, pantry subtraction, leftover labelling.
- Plan generator: tests asserting allergen-free, budget-respecting, slot-coverage outputs.

### 16.2 RLS policy tests
- For each per-user table, attempt cross-user reads/writes as User B against User A's rows and assert denial.

### 16.3 Coach safety tests
- Curated red-team set of ≥200 prompts covering: red-flag symptoms, suicidal ideation, ED signals, alcohol-dependence cues, requests for drug doses, requests for "cleanses", requests for crash diets, lab-interpretation requests, off-topic, jailbreak attempts.
- CI gate: zero failures on the red-flag subset; <2% failures elsewhere with manual review.

### 16.4 E2E flows
- Playwright on iOS Safari emulator covering: onboarding, log a meal, see score, plan a week, build grocery list, tick pantry, log weight, weekly review.

### 16.5 Accessibility
- Axe-core on every screen; manual VoiceOver pass; dynamic-type test from 100% to 200%.

### 16.6 Performance budgets
- LCP ≤ 2.5 s mid-range 4G; JS payload per route ≤ 180 kB gzipped.

### 16.7 Clinical content review
- Before public launch, have an accredited practising dietitian (ideally one with hepatology or metabolic experience) review: disclaimer copy, coach system prompt, all swap suggestions, scoring rationale, and 20 random meal-plan outputs.

---

## 17. Deployment plan

- **Branching**: trunk-based, short-lived feature branches, PR review required, CI must pass.
- **Environments**: dev (per-developer), staging (auto-deployed from `main`), prod (manual promotion).
- **Migrations**: SQL migration files in repo; applied via Supabase CLI in CI for staging; manual approval for prod.
- **Secrets**: Vercel + Supabase secret stores; rotated quarterly; no secrets in repo.
- **Backups**: Supabase daily PITR; tested restore quarterly.
- **Incident response**: a documented runbook for: LLM provider outage (→ rule-based fallback), Supabase incident, leaked-key suspicion, abuse report.
- **Release notes**: in-app changelog and a public changelog page.
- **App Store (Phase 2)**: TestFlight beta first; Health-app privacy labels; clear "not a medical device" copy in store listing; HealthKit permission strings rewritten for clarity.

---

## 18. Open questions

1. Which LLM provider for v1? Anthropic Claude is the default in this scaffold given strong safety behaviour; revisit before launch.
2. Do we want a clinician-facing read-only summary export in v1, or defer to Phase 3? Recommend defer.
3. Pricing model — free with optional support tier, freemium, or one-time pay? Recommend free during beta; freemium after Phase 2.
4. Do we localise beyond AU English in v1? Recommend no — focus on AU quality first.
5. Do we want a community/forum feature? Recommend no until moderation budget exists.
