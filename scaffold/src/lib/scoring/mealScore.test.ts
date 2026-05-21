import { describe, expect, it } from 'vitest';
import { scoreMeal, explainScore, type MealItemInput } from './mealScore';

const item = (name: string, tags: MealItemInput['tags'], grams = 100): MealItemInput => ({
  name,
  tags,
  grams,
});

describe('scoreMeal — bounds', () => {
  it('clamps to [0, 100]', () => {
    const r = scoreMeal([]);
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
  });

  it('empty meal scores below base because of missing veg/protein', () => {
    const r = scoreMeal([]);
    expect(r.score).toBeLessThan(50);
  });
});

describe('scoreMeal — golden examples from PRD §9.2', () => {
  it('grainy tuna salad sandwich + fruit + water → very high', () => {
    const items = [
      item('grainy bread', ['wholegrain'], 80),
      item('tuna in spring water', ['fish_oily', 'lean_protein'], 95),
      item('mixed salad', ['veg'], 100),
      item('cherry tomatoes', ['veg'], 60),
      item('olive oil dressing', ['olive_oil'], 10),
      item('apple', ['fruit'], 150),
    ];
    const r = scoreMeal(items);
    expect(r.score).toBeGreaterThanOrEqual(85);
  });

  it('pub schnitzel + chips + beer → low', () => {
    const items = [
      item('chicken schnitzel (fried)', [
        'lean_protein',
        'sat_fat_heavy',
        'ultra_processed',
        'takeaway',
      ]),
      item('hot chips', ['refined_grain', 'sat_fat_heavy', 'takeaway']),
      item('beer', ['alcohol']),
    ];
    const r = scoreMeal(items);
    expect(r.score).toBeLessThanOrEqual(25);
  });

  it('greek yoghurt + berries + walnuts → high', () => {
    const items = [
      item('natural greek yoghurt', ['dairy_low_fat', 'lean_protein'], 170),
      item('mixed berries', ['fruit'], 80),
      item('walnuts', ['nut_seed'], 15),
    ];
    const r = scoreMeal(items);
    // No veg at breakfast hurts (-8), but lean protein (+10) and unsat fats (+6)
    // recover. Expected ~58. Adding a side of veg would lift to 70+.
    expect(r.score).toBeGreaterThanOrEqual(55);
    expect(r.score).toBeLessThan(70);
  });
});

describe('scoreMeal — allergen handling', () => {
  it('flags an allergen and warns', () => {
    const r = scoreMeal(
      [item('peanut butter on toast', ['nut_seed', 'wholegrain'])],
      { allergies: ['peanut'] },
    );
    expect(r.warnings.length).toBeGreaterThan(0);
    expect(r.breakdown.user_specific).toBeLessThanOrEqual(-20);
  });
});

describe('explainScore', () => {
  it('returns a non-empty string for any score', () => {
    const items = [item('rice', ['refined_grain']), item('beans', ['legume'])];
    const r = scoreMeal(items);
    expect(explainScore(r).length).toBeGreaterThan(0);
  });
});
