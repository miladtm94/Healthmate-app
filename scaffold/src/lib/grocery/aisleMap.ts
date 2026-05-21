/**
 * Map a food's tags / name to a supermarket aisle. Order in `Aisle` controls
 * the order of sections on the rendered grocery list.
 */

export type Aisle =
  | 'produce'
  | 'wholegrains'
  | 'protein'
  | 'dairy'
  | 'pantry'
  | 'frozen'
  | 'other';

const KEYWORDS: Record<Aisle, RegExp[]> = {
  produce: [
    /lettuce|spinach|kale|rocket|cabbage|tomato|cucumber|capsicum|onion|garlic|carrot|potato|sweet\s*potato|pumpkin|broccoli|cauliflower|zucchini|eggplant|beans?\s+\(?fresh|peas\s+fresh|apple|banana|berry|berries|orange|pear|grape|mango|avocado|herb|parsley|coriander|basil|mint|lemon|lime|chilli/i,
  ],
  wholegrains: [
    /oats|rolled\s+oats|brown\s+rice|wholemeal|wholegrain|barley|farro|quinoa|burghul|bulgur|wholewheat\s+pasta|wholegrain\s+bread|grainy\s+bread|rye\s+bread/i,
  ],
  protein: [
    /chicken|turkey|fish|salmon|tuna|sardine|mackerel|prawn|squid|beef|lamb|pork|tofu|tempeh|legume|chickpea|lentil|kidney\s+bean|black\s+bean|baked\s+bean|egg/i,
  ],
  dairy: [
    /milk|yoghurt|yogurt|cheese|feta|ricotta|cottage\s+cheese|haloumi|kefir|labne/i,
  ],
  pantry: [
    /olive\s+oil|vinegar|tahini|hummus\s+dry|spice|salt|pepper|herb\s+dry|stock|passata|tinned|canned|tin\s+of|can\s+of|nut|seed|almond|walnut|pumpkin\s+seed|sunflower\s+seed|dried\s+fruit|raisin|sultana|honey|jam|breadcrumb|flour|sugar/i,
  ],
  frozen: [
    /frozen|frozen\s+veg|frozen\s+fruit|frozen\s+berries|frozen\s+fish/i,
  ],
  other: [],
};

export function aisleFor(name: string, tags: string[] = []): Aisle {
  const n = name.toLowerCase();
  // Frozen first so it wins over fish/veg matches when "frozen" is in the name
  if (KEYWORDS.frozen.some((r) => r.test(n))) return 'frozen';
  if (KEYWORDS.produce.some((r) => r.test(n)) || tags.includes('veg') || tags.includes('fruit'))
    return 'produce';
  if (KEYWORDS.wholegrains.some((r) => r.test(n)) || tags.includes('wholegrain'))
    return 'wholegrains';
  if (
    KEYWORDS.protein.some((r) => r.test(n)) ||
    tags.includes('lean_protein') ||
    tags.includes('fish_oily') ||
    tags.includes('fish_white') ||
    tags.includes('legume') ||
    tags.includes('red_meat') ||
    tags.includes('processed_meat')
  )
    return 'protein';
  if (KEYWORDS.dairy.some((r) => r.test(n)) || tags.includes('dairy_low_fat') || tags.includes('dairy_full_fat'))
    return 'dairy';
  if (KEYWORDS.pantry.some((r) => r.test(n))) return 'pantry';
  return 'other';
}

export const AISLE_ORDER: Aisle[] = [
  'produce',
  'wholegrains',
  'protein',
  'dairy',
  'frozen',
  'pantry',
  'other',
];

export const AISLE_LABEL: Record<Aisle, string> = {
  produce: 'Fresh produce',
  wholegrains: 'Wholegrains',
  protein: 'Protein',
  dairy: 'Dairy & alternatives',
  frozen: 'Frozen',
  pantry: 'Pantry',
  other: 'Other',
};
