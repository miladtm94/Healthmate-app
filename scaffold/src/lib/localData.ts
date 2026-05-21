'use client';

import { useEffect, useMemo, useState } from 'react';
import type { MealSlot } from '@/lib/plan/generator';
import type { FoodTag, MealItemInput } from '@/lib/scoring/mealScore';
import { normaliseFoodTags } from '@/lib/scoring/taxonomy';
import { buildGroceryList, type BuiltList, type PantryItem, type PlanIngredient } from '@/lib/grocery/buildList';

export interface Profile {
  displayName: string;
  ageRange: string;
  sex: string;
  heightCm: number | '';
  dietPattern: string;
  allergies: string[];
  intolerances: string[];
  dislikes: string[];
  cookingSkill: number;
  budgetTier: number;
  mealsOutPerWeek: number;
  householdSize: number;
  flags: {
    t2dm: boolean;
    ckd: boolean;
    pregnant: boolean;
    breastfeeding: boolean;
    edHistory: boolean;
  };
  onboarded: boolean;
}

export interface RecipeIngredient {
  name: string;
  qty: number;
  unit: string;
  tags?: string[];
}

export interface LocalRecipe {
  id: number;
  title: string;
  slot: MealSlot;
  description: string;
  servings: number;
  prepMinutes: number;
  cookMinutes: number;
  score: number;
  tags: string[];
  ingredients: RecipeIngredient[];
  steps: string[];
}

export interface PlanEntry {
  id: string;
  date: string;
  slot: MealSlot;
  recipeId: number;
}

export interface MealLog {
  id: string;
  date: string;
  name: string;
  items: MealItemInput[];
  score: number;
}

export interface HealthMetric {
  id: string;
  date: string;
  weightKg?: number;
  waistCm?: number;
}

export interface HabitLog {
  id: string;
  date: string;
  key: string;
  label: string;
  done: boolean;
}

export interface ActivityLog {
  id: string;
  date: string;
  minutes: number;
  kind: string;
}

export interface WaterLog {
  id: string;
  date: string;
  cups: number;
}

export interface GroceryState {
  checked: Record<string, boolean>;
  pantry: PantryItem[];
}

export interface HealthmateState {
  profile: Profile;
  planDays: 3 | 5 | 7;
  plan: PlanEntry[];
  meals: MealLog[];
  metrics: HealthMetric[];
  habits: HabitLog[];
  activities: ActivityLog[];
  water: WaterLog[];
  grocery: GroceryState;
}

const STORAGE_KEY = 'healthmate.local.v2';

export const HABITS = [
  { key: 'fruit', label: '2 pieces of fruit', hint: 'A piece with breakfast and lunch' },
  { key: 'sugary_drinks', label: 'No sugary drinks', hint: 'Water, tea, or coffee instead' },
  { key: 'movement', label: '30 min movement', hint: 'Walk, stretch, or strength' },
  { key: 'alcohol', label: 'No alcohol today', hint: 'Best for tomorrow' },
];

export const RECIPES: LocalRecipe[] = [
  {
    id: 1,
    title: 'Overnight oats with berries and walnuts',
    slot: 'breakfast',
    description: 'Wholegrain oats, low-fat yoghurt, blueberries, and walnuts.',
    servings: 1,
    prepMinutes: 5,
    cookMinutes: 0,
    score: 88,
    tags: ['wholegrain', 'no_cook'],
    ingredients: [
      { name: 'Rolled oats', qty: 50, unit: 'g', tags: ['wholegrain'] },
      { name: 'Greek yoghurt, natural, low-fat', qty: 120, unit: 'g', tags: ['dairy_low_fat', 'lean_protein'] },
      { name: 'Milk, skim', qty: 100, unit: 'ml', tags: ['dairy_low_fat'] },
      { name: 'Blueberries', qty: 60, unit: 'g', tags: ['fruit'] },
      { name: 'Walnuts', qty: 15, unit: 'g', tags: ['nut_seed'] },
    ],
    steps: ['Combine oats, yoghurt, and milk.', 'Chill overnight.', 'Top with blueberries and walnuts.'],
  },
  {
    id: 2,
    title: 'Tuna and salad grainy sandwich',
    slot: 'lunch',
    description: 'Canned tuna, grainy bread, salad, tomato, cucumber, olive oil.',
    servings: 1,
    prepMinutes: 8,
    cookMinutes: 0,
    score: 86,
    tags: ['fish_white', 'office_friendly'],
    ingredients: [
      { name: 'Wholemeal grainy bread', qty: 2, unit: 'each', tags: ['wholegrain'] },
      { name: 'Tuna, canned in spring water', qty: 95, unit: 'g', tags: ['fish_white', 'lean_protein'] },
      { name: 'Salad mix', qty: 60, unit: 'g', tags: ['veg'] },
      { name: 'Tomato', qty: 60, unit: 'g', tags: ['veg'] },
      { name: 'Cucumber', qty: 40, unit: 'g', tags: ['veg'] },
      { name: 'Extra virgin olive oil', qty: 5, unit: 'ml', tags: ['olive_oil'] },
    ],
    steps: ['Drain tuna and dress with olive oil and lemon.', 'Layer with salad on grainy bread.'],
  },
  {
    id: 3,
    title: 'Mediterranean chickpea bowl',
    slot: 'dinner',
    description: 'Roast veg, chickpeas, brown rice, olive oil, lemon, herbs.',
    servings: 2,
    prepMinutes: 10,
    cookMinutes: 25,
    score: 90,
    tags: ['legume', 'leftovers'],
    ingredients: [
      { name: 'Chickpeas, canned, drained', qty: 240, unit: 'g', tags: ['legume', 'lean_protein'] },
      { name: 'Brown rice', qty: 150, unit: 'g', tags: ['wholegrain'] },
      { name: 'Capsicum, red', qty: 200, unit: 'g', tags: ['veg'] },
      { name: 'Zucchini', qty: 200, unit: 'g', tags: ['veg'] },
      { name: 'Cherry tomatoes', qty: 150, unit: 'g', tags: ['veg'] },
      { name: 'Extra virgin olive oil', qty: 20, unit: 'ml', tags: ['olive_oil'] },
      { name: 'Lemon', qty: 1, unit: 'each' },
    ],
    steps: ['Roast chopped vegetables.', 'Cook brown rice.', 'Warm chickpeas and build bowls.'],
  },
  {
    id: 4,
    title: 'Baked salmon with greens and sweet potato',
    slot: 'dinner',
    description: 'Oily fish with broccoli, green beans, and sweet potato.',
    servings: 2,
    prepMinutes: 10,
    cookMinutes: 25,
    score: 92,
    tags: ['fish_oily', 'omega_3'],
    ingredients: [
      { name: 'Salmon fillet', qty: 240, unit: 'g', tags: ['fish_oily', 'lean_protein'] },
      { name: 'Sweet potato', qty: 300, unit: 'g', tags: ['veg', 'wholegrain'] },
      { name: 'Broccoli', qty: 200, unit: 'g', tags: ['veg'] },
      { name: 'Green beans', qty: 150, unit: 'g', tags: ['veg'] },
      { name: 'Extra virgin olive oil', qty: 15, unit: 'ml', tags: ['olive_oil'] },
      { name: 'Lemon', qty: 1, unit: 'each' },
    ],
    steps: ['Roast sweet potato.', 'Bake salmon for the last 12 minutes.', 'Steam greens and serve with lemon.'],
  },
  {
    id: 5,
    title: 'Lentil dal with brown basmati',
    slot: 'dinner',
    description: 'Red lentils, spinach, tomato, spices, and brown basmati.',
    servings: 3,
    prepMinutes: 10,
    cookMinutes: 30,
    score: 89,
    tags: ['legume', 'budget'],
    ingredients: [
      { name: 'Red lentils, dry', qty: 200, unit: 'g', tags: ['legume', 'lean_protein'] },
      { name: 'Brown basmati rice', qty: 200, unit: 'g', tags: ['wholegrain'] },
      { name: 'Onion', qty: 1, unit: 'each', tags: ['veg'] },
      { name: 'Garlic', qty: 3, unit: 'each' },
      { name: 'Tomato', qty: 200, unit: 'g', tags: ['veg'] },
      { name: 'Spinach, baby', qty: 100, unit: 'g', tags: ['veg'] },
      { name: 'Extra virgin olive oil', qty: 15, unit: 'ml', tags: ['olive_oil'] },
    ],
    steps: ['Soften onion, garlic, and spices.', 'Simmer lentils with tomato.', 'Stir spinach through and serve with rice.'],
  },
  {
    id: 6,
    title: 'Chicken and vegetable stir-fry with brown rice',
    slot: 'dinner',
    description: 'Lean chicken, broccoli, capsicum, carrot, and brown rice.',
    servings: 2,
    prepMinutes: 10,
    cookMinutes: 15,
    score: 84,
    tags: ['lean_protein', 'quick'],
    ingredients: [
      { name: 'Chicken breast, skinless', qty: 240, unit: 'g', tags: ['lean_protein'] },
      { name: 'Brown rice', qty: 150, unit: 'g', tags: ['wholegrain'] },
      { name: 'Broccoli', qty: 200, unit: 'g', tags: ['veg'] },
      { name: 'Capsicum, red', qty: 150, unit: 'g', tags: ['veg'] },
      { name: 'Carrot', qty: 100, unit: 'g', tags: ['veg'] },
      { name: 'Garlic', qty: 2, unit: 'each' },
      { name: 'Ginger', qty: 10, unit: 'g' },
      { name: 'Soy sauce, reduced salt', qty: 15, unit: 'ml' },
    ],
    steps: ['Cook rice.', 'Stir-fry chicken, then vegetables.', 'Return chicken, toss with soy sauce, and serve.'],
  },
  {
    id: 7,
    title: 'Greek yoghurt with fruit and seeds',
    slot: 'breakfast',
    description: 'Natural low-fat yoghurt with strawberries and pumpkin seeds.',
    servings: 1,
    prepMinutes: 3,
    cookMinutes: 0,
    score: 80,
    tags: ['dairy_low_fat', 'snack'],
    ingredients: [
      { name: 'Greek yoghurt, natural, low-fat', qty: 170, unit: 'g', tags: ['dairy_low_fat', 'lean_protein'] },
      { name: 'Strawberries', qty: 80, unit: 'g', tags: ['fruit'] },
      { name: 'Pumpkin seeds', qty: 10, unit: 'g', tags: ['nut_seed'] },
    ],
    steps: ['Spoon yoghurt into a bowl and top with strawberries and seeds.'],
  },
];

const isoToday = () => new Date().toISOString().slice(0, 10);

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function id(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function defaultPlan(days: 3 | 5 | 7 = 3): PlanEntry[] {
  const today = isoToday();
  const recipeBySlot = {
    breakfast: [1, 7, 1, 7, 1, 7, 1],
    lunch: [2, 3, 2, 3, 2, 3, 2],
    dinner: [3, 4, 6, 5, 4, 3, 6],
  };
  const entries: PlanEntry[] = [];
  for (let day = 0; day < days; day++) {
    for (const slot of ['breakfast', 'lunch', 'dinner'] as const) {
      entries.push({
        id: `plan-${day}-${slot}`,
        date: addDays(today, day),
        slot,
        recipeId: recipeBySlot[slot][day] ?? recipeBySlot[slot][0]!,
      });
    }
  }
  return entries;
}

export function defaultState(): HealthmateState {
  const today = isoToday();
  return {
    profile: {
      displayName: 'Ravi',
      ageRange: '30-39',
      sex: 'prefer_not_say',
      heightCm: '',
      dietPattern: 'mediterranean',
      allergies: [],
      intolerances: [],
      dislikes: [],
      cookingSkill: 3,
      budgetTier: 2,
      mealsOutPerWeek: 1,
      householdSize: 1,
      flags: { t2dm: false, ckd: false, pregnant: false, breastfeeding: false, edHistory: false },
      onboarded: false,
    },
    planDays: 3,
    plan: defaultPlan(3),
    meals: [],
    metrics: [
      { id: 'm-1', date: addDays(today, -14), weightKg: 89.4, waistCm: 104 },
      { id: 'm-2', date: addDays(today, -10), weightKg: 89.1 },
      { id: 'm-3', date: addDays(today, -7), weightKg: 88.9, waistCm: 103.4 },
      { id: 'm-4', date: addDays(today, -3), weightKg: 88.6 },
      { id: 'm-5', date: today, weightKg: 88.4, waistCm: 103 },
    ],
    habits: HABITS.map((habit, index) => ({
      id: `h-${index}`,
      date: today,
      key: habit.key,
      label: habit.label,
      done: index < 2,
    })),
    activities: [{ id: 'a-1', date: today, minutes: 25, kind: 'Walk' }],
    water: [{ id: 'w-1', date: today, cups: 5 }],
    grocery: {
      checked: {},
      pantry: [
        { name: 'Brown rice', qty: 100, unit: 'g' },
        { name: 'Extra virgin olive oil', qty: 100, unit: 'ml' },
      ],
    },
  };
}

function reviveState(value: unknown): HealthmateState {
  const base = defaultState();
  if (!value || typeof value !== 'object') return base;
  const partial = value as Partial<HealthmateState>;
  return {
    ...base,
    ...partial,
    profile: { ...base.profile, ...partial.profile, flags: { ...base.profile.flags, ...partial.profile?.flags } },
    grocery: { ...base.grocery, ...partial.grocery },
  };
}

export function recipeById(recipeId: number): LocalRecipe | undefined {
  return RECIPES.find((recipe) => recipe.id === recipeId);
}

export function recipeItems(recipe: LocalRecipe): MealItemInput[] {
  return recipe.ingredients.map((item) => ({
    name: item.name,
    grams: item.unit === 'g' || item.unit === 'ml' ? item.qty : item.qty * 80,
    tags: normaliseFoodTags(item.tags) as FoodTag[],
  }));
}

export function buildListFromPlan(state: HealthmateState): BuiltList {
  const ingredients: PlanIngredient[] = state.plan.flatMap((entry) => {
    const recipe = recipeById(entry.recipeId);
    if (!recipe) return [];
    return recipe.ingredients.map((ingredient) => ({
      name: ingredient.name,
      qty: ingredient.qty,
      unit: ingredient.unit,
      tags: normaliseFoodTags(ingredient.tags),
      recipeServings: recipe.servings,
      plannedServings: Math.max(1, state.profile.householdSize),
    }));
  });
  return buildGroceryList(ingredients, state.grocery.pantry);
}

export function formatDateLabel(date: string): string {
  return new Intl.DateTimeFormat('en-AU', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(`${date}T12:00:00`));
}

export function weeklyWeightInsight(metrics: HealthMetric[]): string {
  const weights = metrics
    .filter((metric) => typeof metric.weightKg === 'number')
    .sort((a, b) => a.date.localeCompare(b.date));
  if (weights.length < 2) return 'Log weight once or twice to see a gentle trend.';
  const first = weights[0]!;
  const last = weights[weights.length - 1]!;
  const diff = (last.weightKg ?? 0) - (first.weightKg ?? 0);
  if (Math.abs(diff) < 0.2) return 'Your trend is steady. That can be a good base while habits settle.';
  const direction = diff < 0 ? 'down' : 'up';
  return `Your logged trend is ${direction} ${Math.abs(diff).toFixed(1)} kg since ${formatDateLabel(first.date)}. Slow changes are the useful ones.`;
}

export function useHealthmateStore() {
  const [state, setState] = useState<HealthmateState>(() => defaultState());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      setState(raw ? reviveState(JSON.parse(raw)) : defaultState());
    } catch {
      setState(defaultState());
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  const actions = useMemo(
    () => ({
      setProfile(profile: Partial<Profile>) {
        setState((current) => ({ ...current, profile: { ...current.profile, ...profile } }));
      },
      setPlanDays(days: 3 | 5 | 7) {
        setState((current) => ({ ...current, planDays: days, plan: defaultPlan(days) }));
      },
      addMetric(metric: Omit<HealthMetric, 'id'>) {
        setState((current) => ({ ...current, metrics: [...current.metrics, { ...metric, id: id('metric') }] }));
      },
      addActivity(activity: Omit<ActivityLog, 'id'>) {
        setState((current) => ({ ...current, activities: [...current.activities, { ...activity, id: id('activity') }] }));
      },
      setWater(date: string, cups: number) {
        setState((current) => ({
          ...current,
          water: [...current.water.filter((item) => item.date !== date), { id: id('water'), date, cups }],
        }));
      },
      toggleHabit(date: string, key: string) {
        setState((current) => {
          const existing = current.habits.find((habit) => habit.date === date && habit.key === key);
          if (existing) {
            return {
              ...current,
              habits: current.habits.map((habit) =>
                habit.id === existing.id ? { ...habit, done: !habit.done } : habit,
              ),
            };
          }
          const meta = HABITS.find((habit) => habit.key === key);
          return {
            ...current,
            habits: [
              ...current.habits,
              { id: id('habit'), date, key, label: meta?.label ?? key, done: true },
            ],
          };
        });
      },
      addMeal(meal: Omit<MealLog, 'id'>) {
        setState((current) => ({ ...current, meals: [...current.meals, { ...meal, id: id('meal') }] }));
      },
      toggleGroceryItem(name: string) {
        setState((current) => ({
          ...current,
          grocery: {
            ...current.grocery,
            checked: { ...current.grocery.checked, [name]: !current.grocery.checked[name] },
          },
        }));
      },
      exportJson() {
        return JSON.stringify(state, null, 2);
      },
      reset() {
        setState(defaultState());
      },
    }),
    [state],
  );

  return { ready, state, actions };
}
