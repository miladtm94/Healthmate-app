/**
 * Meal plan generator. See PRD §5 and §11.
 *
 * The generator is deterministic given a seed so users can reproduce a plan
 * and so we can test it.
 */

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface RecipeSummary {
  id: number;
  name: string;
  cuisine: string;
  cookTimeMin: number;
  prepTimeMin: number;
  servings: number;
  costBand: 'tight' | 'moderate' | 'flexible';
  skill: 'beginner' | 'intermediate' | 'confident';
  tags: string[]; // includes 'vegetarian', 'vegan', 'gluten_free', 'fish_oily', etc.
  mealSlot: MealSlot | 'any';
}

export interface PlanConstraints {
  days: 3 | 5 | 7;
  startsOn: Date;
  dietaryPattern: 'omnivore' | 'pescetarian' | 'vegetarian' | 'vegan' | 'halal' | 'kosher' | 'other';
  allergies: string[];
  intolerances: string[];
  dislikes: string[];
  budgetBand: 'tight' | 'moderate' | 'flexible';
  cookingSkill: 'beginner' | 'intermediate' | 'confident';
  mealsOutPerWeek: number;
  /** Target fish-containing dinners per week, default 2 */
  targetFishDinners?: number;
  seed?: number;
}

export interface PlanEntry {
  onDate: Date;
  mealSlot: MealSlot;
  recipeId: number;
  custom?: string;
}

// Simple deterministic PRNG so tests can pin output
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(arr: T[], rng: () => number): T | undefined {
  if (arr.length === 0) return undefined;
  return arr[Math.floor(rng() * arr.length)];
}

function dietOk(r: RecipeSummary, c: PlanConstraints): boolean {
  if (c.dietaryPattern === 'vegan' && !r.tags.includes('vegan')) return false;
  if (
    c.dietaryPattern === 'vegetarian' &&
    !(r.tags.includes('vegetarian') || r.tags.includes('vegan'))
  )
    return false;
  if (
    c.dietaryPattern === 'pescetarian' &&
    (r.tags.includes('red_meat') || r.tags.includes('processed_meat'))
  )
    return false;
  if (c.dietaryPattern === 'halal' && !r.tags.includes('halal_friendly')) return false;
  if (c.dietaryPattern === 'kosher' && !r.tags.includes('kosher_friendly')) return false;
  return true;
}

function allergenSafe(r: RecipeSummary, c: PlanConstraints): boolean {
  const blocklist = [...c.allergies, ...c.intolerances].map((a) => a.toLowerCase());
  if (blocklist.length === 0) return true;
  return !blocklist.some((a) => r.name.toLowerCase().includes(a));
}

function skillOk(r: RecipeSummary, c: PlanConstraints): boolean {
  if (c.cookingSkill === 'beginner') return r.skill === 'beginner';
  if (c.cookingSkill === 'intermediate') return r.skill !== 'confident';
  return true;
}

function budgetOk(r: RecipeSummary, c: PlanConstraints): boolean {
  if (c.budgetBand === 'tight') return r.costBand === 'tight';
  if (c.budgetBand === 'moderate') return r.costBand !== 'flexible';
  return true;
}

function dislikePenalty(r: RecipeSummary, c: PlanConstraints): number {
  return c.dislikes.filter((d) => r.name.toLowerCase().includes(d.toLowerCase())).length;
}

export function generatePlan(
  library: RecipeSummary[],
  c: PlanConstraints,
): { entries: PlanEntry[]; notes: string[] } {
  const rng = mulberry32(c.seed ?? 42);
  const targetFish = c.targetFishDinners ?? 2;

  const eligible = library
    .filter((r) => dietOk(r, c) && allergenSafe(r, c) && skillOk(r, c) && budgetOk(r, c))
    .filter((r) => dislikePenalty(r, c) === 0);

  const bySlot = (slot: MealSlot) =>
    eligible.filter((r) => r.mealSlot === slot || r.mealSlot === 'any');

  const fishDinners = bySlot('dinner').filter(
    (r) => r.tags.includes('fish_oily') || r.tags.includes('fish_white'),
  );

  const entries: PlanEntry[] = [];
  const notes: string[] = [];
  const usedRecentlyByRecipe = new Map<number, number>(); // recipeId -> last day index used

  // helper to pick avoiding immediate repeats
  const pickFresh = (candidates: RecipeSummary[], dayIdx: number) => {
    const fresh = candidates.filter(
      (r) => (dayIdx - (usedRecentlyByRecipe.get(r.id) ?? -3)) >= 2,
    );
    const pool = fresh.length > 0 ? fresh : candidates;
    return pick(pool, rng);
  };

  // Strategy: schedule fish dinners first on spaced days, then fill
  const fishDayOffsets =
    c.days === 3 ? [0, 2] : c.days === 5 ? [0, 2, 4].slice(0, targetFish) : [0, 3, 5].slice(0, targetFish);

  // Allow "eats out" days — leave dinner slot empty and surface a swap card
  const eatsOutDays = Math.min(c.mealsOutPerWeek, c.days);
  const eatsOutSet = new Set<number>();
  if (eatsOutDays > 0) {
    // place eats-out on weekends if 7-day, otherwise evenly
    const candidates = c.days === 7 ? [5, 6, 4, 3] : c.days === 5 ? [4, 3] : [2];
    for (let i = 0; i < eatsOutDays && i < candidates.length; i++) {
      const value = candidates[i];
      if (value !== undefined) eatsOutSet.add(value);
    }
  }

  for (let d = 0; d < c.days; d++) {
    const date = new Date(c.startsOn);
    date.setDate(date.getDate() + d);

    // breakfast
    const b = pickFresh(bySlot('breakfast'), d);
    if (b) {
      entries.push({ onDate: new Date(date), mealSlot: 'breakfast', recipeId: b.id });
      usedRecentlyByRecipe.set(b.id, d);
    }

    // lunch
    const l = pickFresh(bySlot('lunch'), d);
    if (l) {
      entries.push({ onDate: new Date(date), mealSlot: 'lunch', recipeId: l.id });
      usedRecentlyByRecipe.set(l.id, d);
    }

    // dinner
    if (eatsOutSet.has(d)) {
      entries.push({
        onDate: new Date(date),
        mealSlot: 'dinner',
        recipeId: 0,
        custom: 'Eating out — pick something Med-style: half veg, grilled protein, water.',
      });
      continue;
    }
    const wantFish = fishDayOffsets.includes(d) && fishDinners.length > 0;
    const dinner = wantFish ? pickFresh(fishDinners, d) : pickFresh(bySlot('dinner'), d);
    if (dinner) {
      entries.push({ onDate: new Date(date), mealSlot: 'dinner', recipeId: dinner.id });
      usedRecentlyByRecipe.set(dinner.id, d);
    } else {
      notes.push(`No eligible dinner found for day ${d + 1}. Try widening your budget or skill settings.`);
    }
  }

  // Count fish dinners actually scheduled
  const fishScheduled = entries.filter((e) =>
    fishDinners.some((f) => f.id === e.recipeId),
  ).length;
  if (fishScheduled < targetFish) {
    notes.push(
      `Only ${fishScheduled} fish dinner${fishScheduled === 1 ? '' : 's'} scheduled this week — the guideline suggests two. Swap a dinner if you can.`,
    );
  }

  return { entries, notes };
}
