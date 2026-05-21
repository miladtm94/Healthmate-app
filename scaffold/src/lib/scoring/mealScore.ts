/**
 * Health-Focused Meal Score
 * ─────────────────────────
 * Transparent, deterministic 0–100 indicator of habit quality for one meal.
 * NOT a clinical risk score. NOT a calorie tracker. See PRD §9.
 *
 * Inputs are food tags (curated from FSANZ/USDA + our taxonomy) plus a
 * coarse portion estimate. We deliberately keep the maths legible.
 */

export type FoodTag =
  // food groups
  | 'veg'
  | 'fruit'
  | 'legume'
  | 'wholegrain'
  | 'refined_grain'
  | 'fish_oily'
  | 'fish_white'
  | 'lean_protein'
  | 'red_meat'
  | 'processed_meat'
  | 'dairy_low_fat'
  | 'dairy_full_fat'
  | 'nut_seed'
  | 'olive_oil'
  // quality flags
  | 'sat_fat_heavy'
  | 'added_sugar_heavy'
  | 'added_sugar_mild'
  | 'ultra_processed'
  | 'takeaway'
  | 'alcohol'
  // dietary
  | 'gluten_free'
  | 'vegan'
  | 'vegetarian';

export interface MealItemInput {
  /** Display name, used in templates */
  name: string;
  /** Tags from the foods table */
  tags: FoodTag[];
  /** Estimated grams (or millilitres for liquids). Optional but improves portion math. */
  grams?: number;
}

export interface UserScoringContext {
  allergies?: string[];
  dislikes?: string[];
  /**
   * Plate ratios the user has set themselves to, default ½/¼/¼.
   * Sum must be 1.
   */
  targetPlate?: { veg: number; protein: number; carb: number };
}

export interface ComponentDelta {
  key:
    | 'veg'
    | 'lean_protein'
    | 'wholegrain'
    | 'unsaturated_fat'
    | 'saturated_fat'
    | 'added_sugar'
    | 'ultra_processed'
    | 'alcohol'
    | 'portion_balance'
    | 'user_specific';
  delta: number;
  reason: string;
}

export interface MealScoreResult {
  score: number; // 0–100
  base: number; // always 50
  deltas: ComponentDelta[];
  breakdown: Record<ComponentDelta['key'], number>;
  dominantPositive: ComponentDelta['key'] | null;
  dominantNegative: ComponentDelta['key'] | null;
  warnings: string[]; // allergy collision etc.
}

const BASE = 50;
const MIN = 0;
const MAX = 100;

const has = (items: MealItemInput[], tag: FoodTag) =>
  items.some((i) => i.tags.includes(tag));

const count = (items: MealItemInput[], tag: FoodTag) =>
  items.filter((i) => i.tags.includes(tag)).length;

/**
 * Rough "serve" estimate. A serve of veg is ~75 g cooked / 150 g salad.
 * We use 75 g as the floor since most logged meals will be cooked.
 */
const vegServes = (items: MealItemInput[]): number => {
  const vegItems = items.filter((i) => i.tags.includes('veg'));
  const grams = vegItems.reduce((sum, i) => sum + (i.grams ?? 75), 0);
  return grams / 75;
};

export function scoreMeal(
  items: MealItemInput[],
  ctx: UserScoringContext = {},
): MealScoreResult {
  const deltas: ComponentDelta[] = [];
  const warnings: string[] = [];

  // 1. Vegetables
  const veg = vegServes(items);
  if (veg >= 2) deltas.push({ key: 'veg', delta: +14, reason: 'Two or more veg serves' });
  else if (veg >= 1) deltas.push({ key: 'veg', delta: +8, reason: 'One veg serve' });
  else deltas.push({ key: 'veg', delta: -8, reason: 'No vegetables in this meal' });

  // 2. Lean protein
  const leanProtein =
    has(items, 'lean_protein') ||
    has(items, 'legume') ||
    has(items, 'fish_oily') ||
    has(items, 'fish_white') ||
    has(items, 'dairy_low_fat');
  deltas.push(
    leanProtein
      ? { key: 'lean_protein', delta: +10, reason: 'Lean protein source present' }
      : { key: 'lean_protein', delta: -4, reason: 'No clear lean protein source' },
  );

  // 3. Wholegrain / high-fibre carb
  const wholegrain = has(items, 'wholegrain') || has(items, 'legume');
  const refinedOnly = has(items, 'refined_grain') && !wholegrain;
  if (wholegrain) {
    deltas.push({ key: 'wholegrain', delta: +10, reason: 'Wholegrain or legume carb' });
  } else if (refinedOnly) {
    deltas.push({ key: 'wholegrain', delta: -6, reason: 'Refined-grain dominant' });
  } else {
    deltas.push({ key: 'wholegrain', delta: 0, reason: 'No carb component to score' });
  }

  // 4. Unsaturated fat source
  const unsat =
    has(items, 'olive_oil') ||
    has(items, 'nut_seed') ||
    has(items, 'fish_oily') ||
    items.some((i) => /avocado/i.test(i.name));
  deltas.push(
    unsat
      ? { key: 'unsaturated_fat', delta: +6, reason: 'Includes unsaturated fat source' }
      : { key: 'unsaturated_fat', delta: 0, reason: 'No unsaturated fat highlight' },
  );

  // 5. Saturated fat
  const satHeavy =
    has(items, 'sat_fat_heavy') ||
    has(items, 'processed_meat') ||
    (has(items, 'dairy_full_fat') && (has(items, 'red_meat') || has(items, 'processed_meat')));
  deltas.push(
    satHeavy
      ? { key: 'saturated_fat', delta: -10, reason: 'Saturated-fat heavy' }
      : { key: 'saturated_fat', delta: 0, reason: 'Saturated fat in check' },
  );

  // 6. Added sugar
  if (has(items, 'added_sugar_heavy')) {
    deltas.push({ key: 'added_sugar', delta: -10, reason: 'Added-sugar heavy item' });
  } else if (has(items, 'added_sugar_mild')) {
    deltas.push({ key: 'added_sugar', delta: -4, reason: 'Mild added sugar' });
  } else {
    deltas.push({ key: 'added_sugar', delta: 0, reason: 'No notable added sugar' });
  }

  // 7. Ultra-processed / takeaway
  if (has(items, 'ultra_processed') || has(items, 'takeaway')) {
    deltas.push({ key: 'ultra_processed', delta: -8, reason: 'Ultra-processed or takeaway' });
  } else {
    deltas.push({ key: 'ultra_processed', delta: 0, reason: 'Whole-food based' });
  }

  // 8. Alcohol
  if (has(items, 'alcohol')) {
    deltas.push({ key: 'alcohol', delta: -15, reason: 'Alcohol present' });
  } else {
    deltas.push({ key: 'alcohol', delta: 0, reason: 'Alcohol-free meal' });
  }

  // 9. Portion balance — simple Mediterranean-plate proxy
  // Reward presence of veg + protein + carb together.
  const hasVeg = veg >= 1;
  const hasProtein = leanProtein || has(items, 'red_meat') || has(items, 'dairy_full_fat');
  const hasCarb = wholegrain || has(items, 'refined_grain');
  const balanced = hasVeg && hasProtein && hasCarb;
  if (balanced && veg >= 1.5) {
    deltas.push({ key: 'portion_balance', delta: +6, reason: 'Balanced plate (veg-led)' });
  } else if (!hasVeg && hasProtein && hasCarb) {
    deltas.push({ key: 'portion_balance', delta: -6, reason: 'Missing veg in plate' });
  } else {
    deltas.push({ key: 'portion_balance', delta: 0, reason: 'Partial plate balance' });
  }

  // 10. User-specific
  let userDelta = 0;
  const allergenHits = items.filter((i) =>
    (ctx.allergies ?? []).some((a) =>
      i.name.toLowerCase().includes(a.toLowerCase()),
    ),
  );
  if (allergenHits.length > 0) {
    userDelta -= 20;
    warnings.push(
      `Allergen alert: ${allergenHits.map((i) => i.name).join(', ')}. Please double-check before eating.`,
    );
  }
  const dislikeHits = items.filter((i) =>
    (ctx.dislikes ?? []).some((d) => i.name.toLowerCase().includes(d.toLowerCase())),
  );
  if (dislikeHits.length > 0) {
    userDelta -= 2 * dislikeHits.length;
  }
  deltas.push({
    key: 'user_specific',
    delta: userDelta,
    reason:
      userDelta === 0
        ? 'Matches your preferences'
        : userDelta <= -20
          ? 'Allergen flagged'
          : 'Includes items you usually skip',
  });

  // Aggregate
  const total = deltas.reduce((s, d) => s + d.delta, BASE);
  const score = Math.max(MIN, Math.min(MAX, Math.round(total)));

  const breakdown: Record<ComponentDelta['key'], number> = {
    veg: 0,
    lean_protein: 0,
    wholegrain: 0,
    unsaturated_fat: 0,
    saturated_fat: 0,
    added_sugar: 0,
    ultra_processed: 0,
    alcohol: 0,
    portion_balance: 0,
    user_specific: 0,
  };
  for (const d of deltas) breakdown[d.key] = d.delta;

  const dominantPositive =
    deltas
      .filter((d) => d.delta > 0)
      .sort((a, b) => b.delta - a.delta)[0]?.key ?? null;
  const dominantNegative =
    deltas
      .filter((d) => d.delta < 0)
      .sort((a, b) => a.delta - b.delta)[0]?.key ?? null;

  return {
    score,
    base: BASE,
    deltas,
    breakdown,
    dominantPositive,
    dominantNegative,
    warnings,
  };
}

/**
 * Render a short, non-clinical sentence to surface alongside the score.
 * Templated — NOT generated by an LLM — to keep claims conservative.
 */
export function explainScore(result: MealScoreResult): string {
  const positives: Record<string, string> = {
    veg: 'Lots of veg',
    lean_protein: 'Lean protein',
    wholegrain: 'Good fibre from wholegrains or legumes',
    unsaturated_fat: 'Healthy fat sources',
    portion_balance: 'Nicely balanced plate',
  };
  const tips: Record<string, string> = {
    veg: 'Easy upgrade: add a side of veg or salad next time.',
    lean_protein: 'Easy upgrade: add a lean protein like legumes, fish, chicken, tofu or eggs.',
    wholegrain: 'Easy upgrade: try a grainy bread, brown rice or wholemeal pasta.',
    saturated_fat: 'Easy upgrade: use less butter or fried items; try olive oil instead.',
    added_sugar: 'Easy upgrade: swap the sweet drink or yoghurt for water or natural yoghurt.',
    ultra_processed: 'Easy upgrade: a quick homemade version often works just as well.',
    alcohol: 'Less alcohol is better for long-term health — even one alcohol-free day is a win.',
    portion_balance: 'Easy upgrade: try the ½ veg, ¼ protein, ¼ carb plate next time.',
    user_specific: 'Double-check the ingredients against your allergies and preferences.',
  };

  const pos = result.dominantPositive ? positives[result.dominantPositive] : null;
  const neg = result.dominantNegative ? tips[result.dominantNegative] : null;

  if (pos && neg) return `${pos}. ${neg}`;
  if (pos) return `${pos}. Keep going.`;
  if (neg) return neg;
  return 'A reasonable meal. Small tweaks can make it even more Mediterranean-friendly.';
}
