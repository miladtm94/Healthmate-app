/**
 * Mediterranean Plate Checker
 * ------------------------------------------------------------------
 * Independent of the 0–100 meal score. Where the meal score answers
 * "how habit-quality is this meal overall", the plate checker answers
 * a simpler structural question: "does this look like a balanced plate?"
 *
 * Reference: Qld Health NEMO MAFLD handout — 1/2 vegetables,
 * 1/4 lean protein, 1/4 carbohydrate.
 *
 * Approach: estimate proportional grams contributed to each plate
 * "section" based on tagged items and serving weights.
 */

import type { MealItemInput } from '@/lib/scoring/mealScore';
import { normaliseFoodTags } from '@/lib/scoring/taxonomy';

export interface PlateResult {
  vegPct: number;        // 0..1
  proteinPct: number;
  carbPct: number;
  otherPct: number;
  /** True when within tolerance of the Mediterranean plate target. */
  balanced: boolean;
  tips: string[];
}

const VEG_TAGS = new Set(['veg']);
const PROTEIN_TAGS = new Set([
  'lean_protein',
  'fish_white',
  'fish_oily',
  'legume',
  'dairy_low_fat',
]);
const CARB_TAGS = new Set([
  'wholegrain',
  'refined_grain',
]);

function gramsOf(item: MealItemInput): number {
  return item.grams ?? 100;
}

export function checkPlate(items: MealItemInput[]): PlateResult {
  let veg = 0;
  let protein = 0;
  let carb = 0;
  let other = 0;

  for (const item of items) {
    const g = gramsOf(item);
    if (g <= 0) continue;
    const tags = new Set(normaliseFoodTags(item.tags));

    // Precedence: veg > protein > carb > other. An item with both
    // protein and grain tags (e.g. quinoa) counts as carb for plate
    // visualisation; the meal score still credits its protein.
    if ([...tags].some((t) => VEG_TAGS.has(t))) {
      veg += g;
    } else if ([...tags].some((t) => PROTEIN_TAGS.has(t)) && !tags.has('wholegrain')) {
      protein += g;
    } else if ([...tags].some((t) => CARB_TAGS.has(t))) {
      carb += g;
    } else {
      other += g;
    }
  }

  const total = veg + protein + carb + other;
  if (total === 0) {
    return {
      vegPct: 0,
      proteinPct: 0,
      carbPct: 0,
      otherPct: 0,
      balanced: false,
      tips: ['Add items to your meal to see plate balance.'],
    };
  }

  const vegPct = veg / total;
  const proteinPct = protein / total;
  const carbPct = carb / total;
  const otherPct = other / total;

  const tips: string[] = [];
  if (vegPct < 0.4) tips.push('Try adding more vegetables — aim for about half your plate.');
  if (proteinPct < 0.15) tips.push('Add a lean protein: fish, chicken, eggs, legumes, or tofu.');
  if (carbPct === 0) tips.push('A small portion of wholegrain or starchy veg helps round out the plate.');
  if (otherPct > 0.25) tips.push('Some items don\'t map clearly to plate sections — consider what they\'re adding.');

  const balanced =
    vegPct >= 0.4 && vegPct <= 0.6 &&
    proteinPct >= 0.15 && proteinPct <= 0.35 &&
    carbPct >= 0.15 && carbPct <= 0.35;

  if (balanced && tips.length === 0) {
    tips.push('Nicely balanced — half vegetables, quarter protein, quarter carbs.');
  }

  return { vegPct, proteinPct, carbPct, otherPct, balanced, tips };
}
