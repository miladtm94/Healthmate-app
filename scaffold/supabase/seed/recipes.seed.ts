/**
 * Curated recipes seed.
 * Phase 1 ships ~80 recipes. This file is a representative subset spanning
 * breakfast, lunch, dinner, and snacks across Mediterranean, South Asian,
 * East Asian, and Australian-pub-favourite-but-better-swap styles.
 *
 * `ingredients` is denormalised — ingredient lookup at plan time matches
 * `name` against the foods table (best-effort), and falls back to the
 * `tags` carried on each ingredient line for scoring.
 */

export type RecipeIngredient = {
  name: string;
  qty: number;
  unit: 'g' | 'ml' | 'each' | 'tbsp' | 'tsp' | 'cup';
  tags?: string[];
  optional?: boolean;
};

export type RecipeSeed = {
  name: string;
  slug: string;
  description: string;
  servings: number;
  prep_minutes: number;
  cook_minutes: number;
  meal_slots: ('breakfast' | 'lunch' | 'dinner' | 'snack')[];
  diet_patterns: ('mediterranean' | 'flexitarian' | 'vegetarian' | 'vegan')[];
  cuisine: string;
  skill_min: 1 | 2 | 3 | 4 | 5;
  budget_tier: 1 | 2 | 3;
  tags: string[];
  ingredients: RecipeIngredient[];
  steps: string[];
  base_score: number;
  fish_serving?: boolean;
  red_meat_serving?: boolean;
  alcohol?: boolean;
};

export const RECIPES_SEED: RecipeSeed[] = [
  {
    name: 'Overnight oats with berries and walnuts',
    slug: 'overnight-oats-berries-walnuts',
    description:
      'No-cook breakfast you assemble the night before. Wholegrain oats, low-fat yoghurt, and a handful of berries — sweet enough without added sugar.',
    servings: 1,
    prep_minutes: 5,
    cook_minutes: 0,
    meal_slots: ['breakfast'],
    diet_patterns: ['mediterranean', 'vegetarian', 'flexitarian'],
    cuisine: 'modern',
    skill_min: 1,
    budget_tier: 1,
    tags: ['no_cook', 'meal_prep_friendly', 'high_fibre'],
    ingredients: [
      { name: 'Rolled oats', qty: 50, unit: 'g', tags: ['wholegrain_or_hi_fibre', 'grain'] },
      { name: 'Greek yoghurt, natural, low-fat', qty: 120, unit: 'g', tags: ['dairy', 'low_fat_dairy', 'lean_protein'] },
      { name: 'Milk, skim', qty: 100, unit: 'ml', tags: ['dairy', 'low_fat_dairy'] },
      { name: 'Blueberries', qty: 60, unit: 'g', tags: ['fruit', 'whole_fruit', 'berries'] },
      { name: 'Walnuts', qty: 15, unit: 'g', tags: ['nuts_seeds', 'unsaturated_fat_source'] },
    ],
    steps: [
      'In a jar or container, combine oats, yoghurt, and milk.',
      'Stir, seal, and refrigerate overnight (or at least 4 hours).',
      'In the morning, top with blueberries and walnuts.',
    ],
    base_score: 88,
  },
  {
    name: 'Tuna and salad grainy sandwich',
    slug: 'tuna-salad-grainy-sandwich',
    description:
      'Pantry-friendly lunch on grainy bread. Canned tuna, plenty of salad, no mayo binding — olive oil and lemon instead.',
    servings: 1,
    prep_minutes: 8,
    cook_minutes: 0,
    meal_slots: ['lunch'],
    diet_patterns: ['mediterranean', 'flexitarian'],
    cuisine: 'modern',
    skill_min: 1,
    budget_tier: 1,
    tags: ['pantry_friendly', 'office_friendly'],
    ingredients: [
      { name: 'Wholemeal grainy bread', qty: 2, unit: 'each', tags: ['wholegrain_or_hi_fibre', 'grain'] },
      { name: 'Tuna, canned in spring water', qty: 95, unit: 'g', tags: ['fish', 'lean_protein'] },
      { name: 'Salad mix', qty: 60, unit: 'g', tags: ['vegetable', 'non_starchy_veg', 'leafy_green'] },
      { name: 'Tomato', qty: 60, unit: 'g', tags: ['vegetable', 'non_starchy_veg'] },
      { name: 'Cucumber', qty: 40, unit: 'g', tags: ['vegetable', 'non_starchy_veg'] },
      { name: 'Extra virgin olive oil', qty: 5, unit: 'ml', tags: ['unsaturated_fat_source'] },
    ],
    steps: [
      'Drain the tuna, flake into a bowl, dress with olive oil and a squeeze of lemon.',
      'Layer salad, tomato, cucumber, and tuna between two slices of grainy bread.',
    ],
    base_score: 86,
    fish_serving: true,
  },
  {
    name: 'Mediterranean chickpea bowl',
    slug: 'mediterranean-chickpea-bowl',
    description:
      'Vegetarian dinner that doubles as next-day lunch. Chickpeas, roast veg, brown rice, olive oil, lemon, herbs.',
    servings: 2,
    prep_minutes: 10,
    cook_minutes: 25,
    meal_slots: ['lunch', 'dinner'],
    diet_patterns: ['mediterranean', 'vegetarian', 'vegan'],
    cuisine: 'mediterranean',
    skill_min: 2,
    budget_tier: 1,
    tags: ['meal_prep_friendly', 'leftovers', 'sheet_pan'],
    ingredients: [
      { name: 'Chickpeas, canned, drained', qty: 240, unit: 'g', tags: ['legume', 'lean_protein', 'wholegrain_or_hi_fibre'] },
      { name: 'Brown rice', qty: 150, unit: 'g', tags: ['wholegrain_or_hi_fibre', 'grain'] },
      { name: 'Capsicum, red', qty: 200, unit: 'g', tags: ['vegetable', 'non_starchy_veg'] },
      { name: 'Zucchini', qty: 200, unit: 'g', tags: ['vegetable', 'non_starchy_veg'] },
      { name: 'Cherry tomatoes', qty: 150, unit: 'g', tags: ['vegetable', 'non_starchy_veg'] },
      { name: 'Extra virgin olive oil', qty: 20, unit: 'ml', tags: ['unsaturated_fat_source'] },
      { name: 'Lemon', qty: 1, unit: 'each' },
      { name: 'Parsley', qty: 10, unit: 'g', optional: true },
    ],
    steps: [
      'Preheat oven to 200°C.',
      'Toss chopped capsicum, zucchini, and cherry tomatoes with half the olive oil. Roast 20 minutes.',
      'Meanwhile, cook the brown rice to packet directions.',
      'Warm the chickpeas in a pan with the rest of the olive oil; season.',
      'Build bowls: rice, roast veg, chickpeas. Finish with lemon and parsley.',
    ],
    base_score: 90,
  },
  {
    name: 'Baked salmon with greens and sweet potato',
    slug: 'baked-salmon-greens-sweet-potato',
    description:
      'Oily fish + a half-plate of veg. Counts as one of the recommended two fish servings per week.',
    servings: 2,
    prep_minutes: 10,
    cook_minutes: 25,
    meal_slots: ['dinner'],
    diet_patterns: ['mediterranean', 'flexitarian'],
    cuisine: 'modern',
    skill_min: 2,
    budget_tier: 2,
    tags: ['fish', 'omega_3'],
    ingredients: [
      { name: 'Salmon fillet', qty: 240, unit: 'g', tags: ['fish', 'oily_fish', 'lean_protein', 'unsaturated_fat_source'] },
      { name: 'Sweet potato', qty: 300, unit: 'g', tags: ['vegetable', 'starchy_veg', 'wholegrain_or_hi_fibre'] },
      { name: 'Broccoli', qty: 200, unit: 'g', tags: ['vegetable', 'non_starchy_veg'] },
      { name: 'Green beans', qty: 150, unit: 'g', tags: ['vegetable', 'non_starchy_veg'] },
      { name: 'Extra virgin olive oil', qty: 15, unit: 'ml', tags: ['unsaturated_fat_source'] },
      { name: 'Lemon', qty: 1, unit: 'each' },
    ],
    steps: [
      'Preheat oven to 200°C.',
      'Cube the sweet potato, toss with half the olive oil, roast 25 min.',
      'Add salmon to the tray for the last 12 minutes.',
      'Steam broccoli and green beans 4–5 minutes.',
      'Plate with a squeeze of lemon.',
    ],
    base_score: 92,
    fish_serving: true,
  },
  {
    name: 'Lentil dal with brown basmati',
    slug: 'lentil-dal-brown-basmati',
    description:
      'Comfort food, fibre-loaded. Uses pantry staples; freezes well.',
    servings: 3,
    prep_minutes: 10,
    cook_minutes: 30,
    meal_slots: ['dinner', 'lunch'],
    diet_patterns: ['vegetarian', 'vegan', 'mediterranean'],
    cuisine: 'south_asian',
    skill_min: 2,
    budget_tier: 1,
    tags: ['meal_prep_friendly', 'leftovers', 'budget'],
    ingredients: [
      { name: 'Red lentils, dry', qty: 200, unit: 'g', tags: ['legume', 'lean_protein', 'wholegrain_or_hi_fibre'] },
      { name: 'Brown basmati rice', qty: 200, unit: 'g', tags: ['wholegrain_or_hi_fibre', 'grain'] },
      { name: 'Onion', qty: 1, unit: 'each', tags: ['vegetable'] },
      { name: 'Garlic', qty: 3, unit: 'each' },
      { name: 'Tomato', qty: 200, unit: 'g', tags: ['vegetable', 'non_starchy_veg'] },
      { name: 'Spinach, baby', qty: 100, unit: 'g', tags: ['vegetable', 'non_starchy_veg', 'leafy_green'] },
      { name: 'Extra virgin olive oil', qty: 15, unit: 'ml', tags: ['unsaturated_fat_source'] },
      { name: 'Cumin, ground', qty: 1, unit: 'tsp' },
      { name: 'Turmeric, ground', qty: 1, unit: 'tsp' },
    ],
    steps: [
      'Rinse lentils. Soften onion and garlic in olive oil with the spices.',
      'Add tomato, lentils, and 700 ml water. Simmer 20–25 minutes until lentils break down.',
      'Stir spinach through at the end. Serve over brown rice.',
    ],
    base_score: 89,
  },
  {
    name: 'Chicken and vegetable stir-fry with brown rice',
    slug: 'chicken-veg-stir-fry-brown-rice',
    description:
      'Weeknight quick — lean protein + half-plate veg + wholegrain. Easy to scale and customise.',
    servings: 2,
    prep_minutes: 10,
    cook_minutes: 15,
    meal_slots: ['dinner', 'lunch'],
    diet_patterns: ['flexitarian', 'mediterranean'],
    cuisine: 'east_asian',
    skill_min: 2,
    budget_tier: 2,
    tags: ['quick', 'one_pan'],
    ingredients: [
      { name: 'Chicken breast, skinless', qty: 240, unit: 'g', tags: ['poultry', 'lean_protein'] },
      { name: 'Brown rice', qty: 150, unit: 'g', tags: ['wholegrain_or_hi_fibre', 'grain'] },
      { name: 'Broccoli', qty: 200, unit: 'g', tags: ['vegetable', 'non_starchy_veg'] },
      { name: 'Capsicum, red', qty: 150, unit: 'g', tags: ['vegetable', 'non_starchy_veg'] },
      { name: 'Carrot', qty: 100, unit: 'g', tags: ['vegetable', 'non_starchy_veg'] },
      { name: 'Garlic', qty: 2, unit: 'each' },
      { name: 'Ginger', qty: 10, unit: 'g' },
      { name: 'Soy sauce, reduced salt', qty: 15, unit: 'ml' },
      { name: 'Extra virgin olive oil', qty: 15, unit: 'ml', tags: ['unsaturated_fat_source'] },
    ],
    steps: [
      'Cook brown rice to packet directions.',
      'Stir-fry chicken in oil 4–5 min, set aside.',
      'Stir-fry vegetables 4–5 min with garlic and ginger.',
      'Return chicken, add soy sauce, toss, serve over rice.',
    ],
    base_score: 84,
  },
  {
    name: 'Greek yoghurt with fruit and seeds',
    slug: 'greek-yoghurt-fruit-seeds',
    description:
      'Snack or light breakfast. A "better swap" for sweetened yoghurts.',
    servings: 1,
    prep_minutes: 3,
    cook_minutes: 0,
    meal_slots: ['snack', 'breakfast'],
    diet_patterns: ['mediterranean', 'vegetarian'],
    cuisine: 'modern',
    skill_min: 1,
    budget_tier: 1,
    tags: ['no_cook', 'snack'],
    ingredients: [
      { name: 'Greek yoghurt, natural, low-fat', qty: 170, unit: 'g', tags: ['dairy', 'low_fat_dairy', 'lean_protein'] },
      { name: 'Strawberries', qty: 80, unit: 'g', tags: ['fruit', 'whole_fruit', 'berries'] },
      { name: 'Pumpkin seeds', qty: 10, unit: 'g', tags: ['nuts_seeds', 'unsaturated_fat_source'] },
    ],
    steps: ['Spoon yoghurt into a bowl, top with strawberries and seeds.'],
    base_score: 80,
  },
  {
    name: 'Pub-style steak with chips and beer',
    slug: 'pub-steak-chips-beer',
    description:
      'Reference example of a high-saturated-fat takeaway-style meal. Stored to help the scoring engine compare swaps — not recommended.',
    servings: 1,
    prep_minutes: 0,
    cook_minutes: 0,
    meal_slots: ['dinner'],
    diet_patterns: ['flexitarian'],
    cuisine: 'australian',
    skill_min: 1,
    budget_tier: 3,
    tags: ['eat_out', 'reference_only'],
    ingredients: [
      { name: 'Beef steak, sirloin', qty: 250, unit: 'g', tags: ['red_meat', 'saturated_fat_high'] },
      { name: 'Hot chips', qty: 200, unit: 'g', tags: ['ultra_processed', 'saturated_fat_high', 'refined_grain'] },
      { name: 'Beer, regular', qty: 375, unit: 'ml', tags: ['alcohol'] },
    ],
    steps: ['Reference recipe — used to demonstrate scoring contrast.'],
    base_score: 20,
    red_meat_serving: true,
    alcohol: true,
  },
];
