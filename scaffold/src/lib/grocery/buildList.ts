/**
 * Build a grocery list from a meal plan.
 * See PRD §10 for the algorithm.
 */
import { aisleFor, AISLE_ORDER, AISLE_LABEL, type Aisle } from './aisleMap';

export interface PlanIngredient {
  foodId?: number;
  name: string;
  qty: number;
  unit: string;
  tags?: string[];
  /** Servings the recipe was authored for. */
  recipeServings: number;
  /** Servings the user planned. */
  plannedServings: number;
}

export interface PantryItem {
  foodId?: number;
  name: string;
  qty: number;
  unit: string;
}

export interface GroceryLine {
  name: string;
  qty: number;
  unit: string;
  aisle: Aisle;
  isPantryDeducted: boolean;
  foodId?: number;
}

export interface BuiltList {
  sections: { aisle: Aisle; label: string; items: GroceryLine[] }[];
  total: number;
  pantryDeductions: number;
}

// ----------------------------------------------------------
// Unit normalisation
// ----------------------------------------------------------

const MASS_TO_G: Record<string, number> = {
  g: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  oz: 28.3495,
  lb: 453.592,
};
const VOL_TO_ML: Record<string, number> = {
  ml: 1,
  l: 1000,
  litre: 1000,
  litres: 1000,
  tsp: 5,
  tbsp: 15,
  cup: 250,
  cups: 250,
};
const COUNT_UNITS = new Set(['each', 'whole', 'pcs', 'piece', 'pieces', 'clove', 'cloves']);

function canonicalise(qty: number, unit: string): { qty: number; unit: string } {
  const u = unit.toLowerCase().trim();
  if (u in MASS_TO_G) return { qty: qty * (MASS_TO_G[u] ?? 1), unit: 'g' };
  if (u in VOL_TO_ML) return { qty: qty * (VOL_TO_ML[u] ?? 1), unit: 'ml' };
  if (COUNT_UNITS.has(u)) return { qty, unit: 'each' };
  return { qty, unit: u };
}

// Round up to nice purchase quantities
function roundUpPurchase(qty: number, unit: string, name: string): { qty: number; unit: string } {
  if (unit === 'g') {
    if (qty <= 100) return { qty: 100, unit: 'g' };
    if (qty <= 250) return { qty: 250, unit: 'g' };
    if (qty <= 500) return { qty: 500, unit: 'g' };
    if (qty <= 1000) return { qty: 1, unit: 'kg' };
    return { qty: Math.ceil(qty / 1000), unit: 'kg' };
  }
  if (unit === 'ml') {
    if (qty <= 250) return { qty: 250, unit: 'ml' };
    if (qty <= 500) return { qty: 500, unit: 'ml' };
    if (qty <= 1000) return { qty: 1, unit: 'L' };
    return { qty: Math.ceil(qty / 1000), unit: 'L' };
  }
  if (unit === 'each') {
    return { qty: Math.ceil(qty), unit: /onion|garlic|lemon|lime|apple|banana|egg/i.test(name) ? 'each' : 'each' };
  }
  return { qty, unit };
}

// ----------------------------------------------------------
// Builder
// ----------------------------------------------------------

const aggKey = (i: { foodId?: number; name: string; unit: string }) =>
  `${i.foodId ?? 'n:' + i.name.toLowerCase()}::${i.unit}`;

export function buildGroceryList(
  ingredients: PlanIngredient[],
  pantry: PantryItem[] = [],
): BuiltList {
  // 1. Expand each ingredient by servings ratio
  const expanded = ingredients.map((ing) => {
    const ratio = ing.plannedServings / Math.max(1, ing.recipeServings);
    const c = canonicalise(ing.qty * ratio, ing.unit);
    return { ...ing, qty: c.qty, unit: c.unit };
  });

  // 2. Aggregate by (foodId|name, unit)
  const agg = new Map<
    string,
    { foodId?: number; name: string; qty: number; unit: string; tags: string[] }
  >();
  for (const i of expanded) {
    const k = aggKey(i);
    const existing = agg.get(k);
    if (existing) {
      existing.qty += i.qty;
    } else {
      agg.set(k, { foodId: i.foodId, name: i.name, qty: i.qty, unit: i.unit, tags: i.tags ?? [] });
    }
  }

  // 3. Pantry subtraction
  let pantryDeductions = 0;
  for (const p of pantry) {
    const c = canonicalise(p.qty, p.unit);
    const k = aggKey({ foodId: p.foodId, name: p.name, unit: c.unit });
    const it = agg.get(k);
    if (!it) continue;
    const before = it.qty;
    it.qty = Math.max(0, it.qty - c.qty);
    if (it.qty < before) pantryDeductions++;
  }

  // 4. Round up to purchase units + assign aisle
  const lines: GroceryLine[] = [];
  for (const it of agg.values()) {
    if (it.qty <= 0) continue;
    const r = roundUpPurchase(it.qty, it.unit, it.name);
    lines.push({
      name: it.name,
      qty: r.qty,
      unit: r.unit,
      aisle: aisleFor(it.name, it.tags),
      isPantryDeducted: false,
      foodId: it.foodId,
    });
  }

  // 5. Group by aisle, sort within aisle
  const sections = AISLE_ORDER.map((aisle) => ({
    aisle,
    label: AISLE_LABEL[aisle],
    items: lines
      .filter((l) => l.aisle === aisle)
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((s) => s.items.length > 0);

  return {
    sections,
    total: lines.length,
    pantryDeductions,
  };
}
