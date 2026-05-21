import type { FoodTag } from './mealScore';

const LEGACY_TAGS: Record<string, FoodTag[]> = {
  vegetable: ['veg'],
  non_starchy_veg: ['veg'],
  leafy_green: ['veg'],
  starchy_veg: ['veg', 'wholegrain'],
  wholegrain_or_hi_fibre: ['wholegrain'],
  grain: ['wholegrain'],
  fish: ['fish_white'],
  oily_fish: ['fish_oily'],
  poultry: ['lean_protein'],
  egg: ['lean_protein'],
  dairy: ['dairy_full_fat'],
  low_fat_dairy: ['dairy_low_fat'],
  plant_protein: ['legume'],
  nuts_seeds: ['nut_seed'],
  unsaturated_fat_source: ['olive_oil'],
  saturated_fat_high: ['sat_fat_heavy'],
  added_sugar_high: ['added_sugar_heavy'],
  added_sugar_mild: ['added_sugar_mild'],
  whole_fruit: ['fruit'],
};

const FOOD_TAGS = new Set<FoodTag>([
  'veg',
  'fruit',
  'legume',
  'wholegrain',
  'refined_grain',
  'fish_oily',
  'fish_white',
  'lean_protein',
  'red_meat',
  'processed_meat',
  'dairy_low_fat',
  'dairy_full_fat',
  'nut_seed',
  'olive_oil',
  'sat_fat_heavy',
  'added_sugar_heavy',
  'added_sugar_mild',
  'ultra_processed',
  'takeaway',
  'alcohol',
  'gluten_free',
  'vegan',
  'vegetarian',
]);

export function normaliseFoodTags(tags: readonly string[] = []): FoodTag[] {
  const out = new Set<FoodTag>();
  for (const tag of tags) {
    if (FOOD_TAGS.has(tag as FoodTag)) {
      out.add(tag as FoodTag);
      continue;
    }
    for (const mapped of LEGACY_TAGS[tag] ?? []) {
      out.add(mapped);
    }
  }
  return [...out];
}

export function hasFoodTag(tags: readonly string[], tag: FoodTag): boolean {
  return normaliseFoodTags(tags).includes(tag);
}
