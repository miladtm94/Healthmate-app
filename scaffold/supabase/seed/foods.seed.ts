/**
 * Curated foods seed.
 * Phase 1 ships ~400 foods. This file is a representative stub —
 * the production list should be expanded from FSANZ AFCD + USDA FDC
 * with manual tagging by a dietitian collaborator.
 *
 * Tags here must match the FoodTag union in src/lib/scoring/mealScore.ts.
 */

export type FoodSeed = {
  name: string;
  source: 'curated';
  serving_size_g?: number;
  serving_size_ml?: number;
  energy_kj?: number;
  protein_g?: number;
  fat_total_g?: number;
  fat_saturated_g?: number;
  carbs_g?: number;
  sugars_added_g?: number;
  fibre_g?: number;
  sodium_mg?: number;
  tags: string[];
  is_ultra_processed?: boolean;
  default_aisle: 'produce' | 'wholegrains' | 'protein' | 'dairy' | 'pantry' | 'frozen' | 'other';
};

export const FOODS_SEED: FoodSeed[] = [
  // ---- Vegetables -------------------------------------------------------
  { name: 'Broccoli, raw', source: 'curated', serving_size_g: 100, energy_kj: 142, protein_g: 2.8, fibre_g: 2.6, tags: ['vegetable','non_starchy_veg'], default_aisle: 'produce' },
  { name: 'Spinach, raw', source: 'curated', serving_size_g: 60, energy_kj: 60, protein_g: 1.7, fibre_g: 1.3, tags: ['vegetable','non_starchy_veg','leafy_green'], default_aisle: 'produce' },
  { name: 'Tomato', source: 'curated', serving_size_g: 120, energy_kj: 90, protein_g: 1.1, fibre_g: 1.4, tags: ['vegetable','non_starchy_veg'], default_aisle: 'produce' },
  { name: 'Carrot', source: 'curated', serving_size_g: 80, energy_kj: 137, protein_g: 0.8, fibre_g: 2.4, tags: ['vegetable','non_starchy_veg'], default_aisle: 'produce' },
  { name: 'Capsicum, red', source: 'curated', serving_size_g: 100, energy_kj: 130, fibre_g: 2.1, tags: ['vegetable','non_starchy_veg'], default_aisle: 'produce' },
  { name: 'Sweet potato, baked', source: 'curated', serving_size_g: 150, energy_kj: 540, fibre_g: 3.8, tags: ['vegetable','starchy_veg','wholegrain_or_hi_fibre'], default_aisle: 'produce' },
  { name: 'Salad mix', source: 'curated', serving_size_g: 80, energy_kj: 55, fibre_g: 1.3, tags: ['vegetable','non_starchy_veg','leafy_green'], default_aisle: 'produce' },

  // ---- Fruit -----------------------------------------------------------
  { name: 'Apple', source: 'curated', serving_size_g: 150, energy_kj: 320, fibre_g: 3.5, tags: ['fruit','whole_fruit'], default_aisle: 'produce' },
  { name: 'Banana', source: 'curated', serving_size_g: 120, energy_kj: 460, fibre_g: 2.8, tags: ['fruit','whole_fruit'], default_aisle: 'produce' },
  { name: 'Blueberries', source: 'curated', serving_size_g: 80, energy_kj: 190, fibre_g: 2.1, tags: ['fruit','whole_fruit','berries'], default_aisle: 'produce' },
  { name: 'Orange', source: 'curated', serving_size_g: 130, energy_kj: 250, fibre_g: 2.8, tags: ['fruit','whole_fruit'], default_aisle: 'produce' },
  { name: 'Strawberries', source: 'curated', serving_size_g: 100, energy_kj: 130, fibre_g: 2.0, tags: ['fruit','whole_fruit','berries'], default_aisle: 'produce' },

  // ---- Legumes ---------------------------------------------------------
  { name: 'Chickpeas, canned, drained', source: 'curated', serving_size_g: 120, energy_kj: 520, protein_g: 8.0, fibre_g: 6.4, tags: ['legume','lean_protein','wholegrain_or_hi_fibre'], default_aisle: 'pantry' },
  { name: 'Lentils, cooked', source: 'curated', serving_size_g: 100, energy_kj: 480, protein_g: 9.0, fibre_g: 7.9, tags: ['legume','lean_protein','wholegrain_or_hi_fibre'], default_aisle: 'pantry' },
  { name: 'Kidney beans, canned', source: 'curated', serving_size_g: 120, energy_kj: 460, protein_g: 8.7, fibre_g: 7.4, tags: ['legume','lean_protein','wholegrain_or_hi_fibre'], default_aisle: 'pantry' },
  { name: 'Tofu, firm', source: 'curated', serving_size_g: 100, energy_kj: 600, protein_g: 14, tags: ['legume','lean_protein','plant_protein'], default_aisle: 'protein' },

  // ---- Fish + seafood --------------------------------------------------
  { name: 'Salmon, baked', source: 'curated', serving_size_g: 120, energy_kj: 940, protein_g: 25, fat_total_g: 13, fat_saturated_g: 3.0, tags: ['fish','oily_fish','lean_protein','unsaturated_fat_source'], default_aisle: 'protein' },
  { name: 'Tuna, canned in spring water', source: 'curated', serving_size_g: 95, energy_kj: 480, protein_g: 24, tags: ['fish','lean_protein'], default_aisle: 'pantry' },
  { name: 'Sardines, canned in olive oil', source: 'curated', serving_size_g: 90, energy_kj: 720, protein_g: 21, tags: ['fish','oily_fish','lean_protein','unsaturated_fat_source'], default_aisle: 'pantry' },
  { name: 'White fish fillet, grilled', source: 'curated', serving_size_g: 130, energy_kj: 540, protein_g: 27, tags: ['fish','lean_protein'], default_aisle: 'protein' },

  // ---- Poultry + eggs --------------------------------------------------
  { name: 'Chicken breast, grilled, skinless', source: 'curated', serving_size_g: 120, energy_kj: 780, protein_g: 32, fat_saturated_g: 1.2, tags: ['poultry','lean_protein'], default_aisle: 'protein' },
  { name: 'Egg, whole, boiled', source: 'curated', serving_size_g: 50, energy_kj: 310, protein_g: 6.3, tags: ['egg','lean_protein'], default_aisle: 'protein' },

  // ---- Red + processed meat (flagged) ---------------------------------
  { name: 'Beef mince, lean, cooked', source: 'curated', serving_size_g: 100, energy_kj: 720, protein_g: 23, fat_saturated_g: 4.5, tags: ['red_meat','lean_protein','saturated_fat_high'], default_aisle: 'protein' },
  { name: 'Bacon, grilled', source: 'curated', serving_size_g: 50, energy_kj: 720, protein_g: 12, fat_saturated_g: 5.0, sodium_mg: 900, tags: ['processed_meat','saturated_fat_high','ultra_processed'], is_ultra_processed: true, default_aisle: 'protein' },
  { name: 'Salami', source: 'curated', serving_size_g: 30, energy_kj: 480, fat_saturated_g: 4.2, sodium_mg: 600, tags: ['processed_meat','saturated_fat_high','ultra_processed'], is_ultra_processed: true, default_aisle: 'protein' },

  // ---- Dairy -----------------------------------------------------------
  { name: 'Milk, skim', source: 'curated', serving_size_ml: 250, energy_kj: 390, protein_g: 9, fat_saturated_g: 0.2, tags: ['dairy','low_fat_dairy','lean_protein'], default_aisle: 'dairy' },
  { name: 'Greek yoghurt, natural, low-fat', source: 'curated', serving_size_g: 170, energy_kj: 450, protein_g: 17, fat_saturated_g: 0.5, tags: ['dairy','low_fat_dairy','lean_protein'], default_aisle: 'dairy' },
  { name: 'Cheddar cheese, full-fat', source: 'curated', serving_size_g: 30, energy_kj: 520, protein_g: 7.5, fat_saturated_g: 6.5, tags: ['dairy','saturated_fat_high'], default_aisle: 'dairy' },
  { name: 'Cottage cheese, low-fat', source: 'curated', serving_size_g: 100, energy_kj: 360, protein_g: 12, fat_saturated_g: 1.0, tags: ['dairy','low_fat_dairy','lean_protein'], default_aisle: 'dairy' },

  // ---- Wholegrains + starches -----------------------------------------
  { name: 'Rolled oats, cooked', source: 'curated', serving_size_g: 200, energy_kj: 600, protein_g: 5.5, fibre_g: 4.0, tags: ['wholegrain_or_hi_fibre','grain'], default_aisle: 'pantry' },
  { name: 'Brown rice, cooked', source: 'curated', serving_size_g: 150, energy_kj: 700, protein_g: 4.0, fibre_g: 2.6, tags: ['wholegrain_or_hi_fibre','grain'], default_aisle: 'pantry' },
  { name: 'Wholemeal grainy bread', source: 'curated', serving_size_g: 60, energy_kj: 630, protein_g: 6.0, fibre_g: 4.2, tags: ['wholegrain_or_hi_fibre','grain'], default_aisle: 'wholegrains' },
  { name: 'White bread', source: 'curated', serving_size_g: 60, energy_kj: 650, protein_g: 5.0, fibre_g: 1.2, tags: ['refined_grain','grain'], default_aisle: 'wholegrains' },
  { name: 'Quinoa, cooked', source: 'curated', serving_size_g: 150, energy_kj: 740, protein_g: 6.0, fibre_g: 3.8, tags: ['wholegrain_or_hi_fibre','grain'], default_aisle: 'pantry' },
  { name: 'Wholemeal pasta, cooked', source: 'curated', serving_size_g: 180, energy_kj: 940, protein_g: 9.0, fibre_g: 6.5, tags: ['wholegrain_or_hi_fibre','grain'], default_aisle: 'pantry' },

  // ---- Fats + nuts -----------------------------------------------------
  { name: 'Extra virgin olive oil', source: 'curated', serving_size_ml: 15, energy_kj: 510, fat_total_g: 14, fat_saturated_g: 2.0, tags: ['unsaturated_fat_source'], default_aisle: 'pantry' },
  { name: 'Avocado', source: 'curated', serving_size_g: 50, energy_kj: 350, fat_total_g: 8, fat_saturated_g: 1.2, fibre_g: 3.4, tags: ['unsaturated_fat_source','fruit'], default_aisle: 'produce' },
  { name: 'Walnuts', source: 'curated', serving_size_g: 30, energy_kj: 820, protein_g: 4.5, fat_total_g: 20, fibre_g: 2.0, tags: ['nuts_seeds','unsaturated_fat_source'], default_aisle: 'pantry' },
  { name: 'Almonds, unsalted', source: 'curated', serving_size_g: 30, energy_kj: 750, protein_g: 6.3, fat_total_g: 15, fibre_g: 3.8, tags: ['nuts_seeds','unsaturated_fat_source'], default_aisle: 'pantry' },
  { name: 'Butter', source: 'curated', serving_size_g: 10, energy_kj: 300, fat_total_g: 8.1, fat_saturated_g: 5.4, tags: ['saturated_fat_high'], default_aisle: 'dairy' },

  // ---- Discretionary / drinks (flagged) -------------------------------
  { name: 'Soft drink, cola', source: 'curated', serving_size_ml: 375, energy_kj: 660, sugars_added_g: 40, tags: ['added_sugar_high','ultra_processed'], is_ultra_processed: true, default_aisle: 'pantry' },
  { name: 'Orange juice', source: 'curated', serving_size_ml: 250, energy_kj: 460, sugars_added_g: 0, tags: ['added_sugar_high'], default_aisle: 'pantry' },
  { name: 'Hot chips', source: 'curated', serving_size_g: 150, energy_kj: 1700, fat_total_g: 21, fat_saturated_g: 4.0, tags: ['ultra_processed','saturated_fat_high','refined_grain'], is_ultra_processed: true, default_aisle: 'frozen' },
  { name: 'Plain biscuit, sweet', source: 'curated', serving_size_g: 30, energy_kj: 600, sugars_added_g: 8, fat_saturated_g: 3.0, tags: ['added_sugar_high','ultra_processed','refined_grain'], is_ultra_processed: true, default_aisle: 'pantry' },
  { name: 'Beer, regular', source: 'curated', serving_size_ml: 375, energy_kj: 580, tags: ['alcohol'], default_aisle: 'other' },
  { name: 'Wine, red', source: 'curated', serving_size_ml: 150, energy_kj: 500, tags: ['alcohol'], default_aisle: 'other' },
  { name: 'Water, still', source: 'curated', serving_size_ml: 250, energy_kj: 0, tags: ['water'], default_aisle: 'other' },
];
