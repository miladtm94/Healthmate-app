/**
 * Seed runner. Uses the service-role key — DO NOT bundle into client code.
 * Run with:  pnpm seed
 *
 * Idempotent-ish: foods/recipes upsert on name (foods) and slug (recipes).
 */
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { FOODS_SEED } from './foods.seed';
import { RECIPES_SEED } from './recipes.seed';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env.');
  process.exit(1);
}

const supa = createClient(url, key, { auth: { persistSession: false } });

async function seedSources() {
  const sources = [
    {
      short_code: 'QLD_NEMO_MAFLD_2024',
      title: 'Managing Metabolic Associated Fatty Liver Disease (MAFLD)',
      publisher: 'Queensland Health — NEMO Nutrition Education Materials Online',
      year: 2024,
      url: 'https://www.health.qld.gov.au/__data/assets/pdf_file/0023/152006/hphe_mafld.pdf',
      notes: 'Patient handout. Developed Oct 2024, review Oct 2027.',
    },
    {
      short_code: 'EASL_EASD_EASO_2024_MASLD',
      title: 'EASL–EASD–EASO Clinical Practice Guidelines on MASLD',
      publisher: 'Journal of Hepatology / Diabetologia / Obesity Facts',
      year: 2024,
    },
    {
      short_code: 'AASLD_2023_NAFLD',
      title: 'AASLD Practice Guidance on Clinical Assessment and Management of NAFLD',
      publisher: 'Hepatology',
      year: 2023,
    },
    {
      short_code: 'AU_DIETARY_GUIDELINES',
      title: 'Australian Dietary Guidelines / Eat for Health',
      publisher: 'NHMRC',
      year: 2013,
      url: 'https://www.eatforhealth.gov.au',
    },
    {
      short_code: 'AU_PHYSICAL_ACTIVITY_GUIDELINES',
      title: 'Australian Physical Activity & Sedentary Behaviour Guidelines',
      publisher: 'Department of Health and Aged Care',
      year: 2021,
    },
    {
      short_code: 'FSANZ_AFCD',
      title: 'Australian Food Composition Database',
      publisher: 'Food Standards Australia New Zealand',
      year: 2023,
    },
    {
      short_code: 'USDA_FDC',
      title: 'FoodData Central',
      publisher: 'USDA Agricultural Research Service',
      year: 2024,
    },
  ];
  const { error } = await supa.from('source_references').upsert(sources, { onConflict: 'short_code' });
  if (error) throw error;
  console.log(`Seeded ${sources.length} sources`);
}

async function seedFoods() {
  // Foods: upsert by name. In production add a stable external_id.
  const { error } = await supa.from('foods').upsert(FOODS_SEED as any, { onConflict: 'name' });
  if (error) throw error;
  console.log(`Seeded ${FOODS_SEED.length} foods`);
}

async function seedRecipes() {
  const rows = RECIPES_SEED.map((r) => ({
    ...r,
    ingredients: r.ingredients,
    steps: r.steps,
  }));
  const { error } = await supa.from('recipes').upsert(rows as any, { onConflict: 'slug' });
  if (error) throw error;
  console.log(`Seeded ${RECIPES_SEED.length} recipes`);
}

async function main() {
  console.log('Healthmate — running seed...');
  await seedSources();
  await seedFoods();
  await seedRecipes();
  console.log('Done.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
