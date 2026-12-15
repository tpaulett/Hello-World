/**
 * Food lookups against two free public databases:
 *  - USDA FoodData Central: generic whole foods ("banana", "chicken breast").
 *    Free API key at https://fdc.nal.usda.gov/api-key-signup ; DEMO_KEY is
 *    heavily rate limited, so set EXPO_PUBLIC_USDA_API_KEY for real use.
 *  - Open Food Facts: branded/packaged foods and barcode lookups. No key, but
 *    they ask apps to send a descriptive User-Agent.
 */
import type { Food, Nutrients } from './types';

const USDA_KEY = process.env.EXPO_PUBLIC_USDA_API_KEY || 'DEMO_KEY';
// Browsers don't let pages set User-Agent, so only send it from the native app.
const OFF_HEADERS: Record<string, string> =
  typeof document === 'undefined' ? { 'User-Agent': 'CalorieTracker/1.0 (iOS app)' } : {};
const OFF_FIELDS = 'code,product_name,brands,serving_size,nutriments';

/** fetch with one retry on busy/overloaded responses (Open Food Facts search often returns 503). */
async function fetchRetry(url: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, init);
  if (res.status !== 429 && res.status < 500) return res;
  await new Promise((r) => setTimeout(r, 1200));
  if (init.signal?.aborted) return res;
  return fetch(url, init);
}

// ---------- USDA ----------

type UsdaNutrient = { nutrientId: number; unitName: string; value: number };
type UsdaFood = {
  fdcId: number;
  description: string;
  brandOwner?: string;
  dataType?: string;
  servingSize?: number;
  servingSizeUnit?: string;
  householdServingFullText?: string;
  foodNutrients: UsdaNutrient[];
};

function usdaValue(list: UsdaNutrient[], ids: number[]): number | undefined {
  for (const id of ids) {
    const n = list.find((x) => x.nutrientId === id && x.unitName.toUpperCase() !== 'KJ');
    if (n) return n.value;
  }
  return undefined;
}

export function fromUsda(f: UsdaFood): Food {
  const n = f.foodNutrients;
  // Search results report nutrients per 100 g; branded foods also give a serving size.
  const per100: Nutrients = {
    calories: usdaValue(n, [1008, 2047, 2048]) ?? 0,
    protein: usdaValue(n, [1003]) ?? 0,
    fat: usdaValue(n, [1004]) ?? 0,
    carbs: usdaValue(n, [1005]) ?? 0,
    fiber: usdaValue(n, [1079]),
    sugar: usdaValue(n, [2000]),
    sodium: usdaValue(n, [1093]),
  };
  let servingLabel = '100 g';
  let nutrients = per100;
  const unit = f.servingSizeUnit?.toLowerCase();
  if (f.servingSize && (unit === 'g' || unit === 'ml')) {
    const k = f.servingSize / 100;
    nutrients = Object.fromEntries(
      Object.entries(per100).map(([key, v]) => [key, v == null ? v : v * k]),
    ) as Nutrients;
    const size = `${Math.round(f.servingSize)} ${unit}`;
    servingLabel = f.householdServingFullText ? `${f.householdServingFullText} (${size})` : size;
  }
  return {
    id: `usda-${f.fdcId}`,
    name: titleCase(f.description),
    brand: f.brandOwner ? titleCase(f.brandOwner) : undefined,
    servingLabel,
    nutrients,
    source: 'usda',
  };
}

async function searchUsda(query: string, signal?: AbortSignal): Promise<Food[]> {
  const url =
    `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${USDA_KEY}` +
    `&query=${encodeURIComponent(query)}&pageSize=15&dataType=Foundation,SR%20Legacy`;
  const res = await fetchRetry(url, { signal });
  if (!res.ok) throw new Error(`USDA ${res.status}`);
  const data = (await res.json()) as { foods?: UsdaFood[] };
  return (data.foods ?? []).map(fromUsda).filter((f) => f.nutrients.calories > 0);
}

// ---------- Open Food Facts ----------

type OffProduct = {
  code?: string;
  product_name?: string;
  brands?: string;
  serving_size?: string;
  nutriments?: Record<string, number | string | undefined>;
};

export function fromOff(p: OffProduct): Food | null {
  const nm = p.nutriments ?? {};
  const num = (k: string) => {
    const v = nm[k];
    const n = typeof v === 'string' ? parseFloat(v) : v;
    return n == null || Number.isNaN(n) ? undefined : n;
  };
  const hasServing = num('energy-kcal_serving') != null && !!p.serving_size;
  const suffix = hasServing ? '_serving' : '_100g';
  const calories = num(`energy-kcal${suffix}`);
  if (!p.product_name || calories == null) return null;
  const sodiumG = num(`sodium${suffix}`);
  return {
    id: `off-${p.code ?? p.product_name}`,
    name: p.product_name.trim(),
    brand: p.brands?.split(',')[0]?.trim() || undefined,
    servingLabel: hasServing ? p.serving_size!.trim() : '100 g',
    nutrients: {
      calories,
      protein: num(`proteins${suffix}`) ?? 0,
      carbs: num(`carbohydrates${suffix}`) ?? 0,
      fat: num(`fat${suffix}`) ?? 0,
      fiber: num(`fiber${suffix}`),
      sugar: num(`sugars${suffix}`),
      sodium: sodiumG == null ? undefined : sodiumG * 1000,
    },
    source: 'off',
    barcode: p.code,
  };
}

async function searchOff(query: string, signal?: AbortSignal): Promise<Food[]> {
  const url =
    `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}` +
    `&search_simple=1&action=process&json=1&page_size=20&fields=${OFF_FIELDS}` +
    // Products sold in the US; drop this to search every country.
    `&tagtype_0=countries&tag_contains_0=contains&tag_0=united-states`;
  const res = await fetchRetry(url, { headers: OFF_HEADERS, signal });
  if (!res.ok) throw new Error(`Open Food Facts ${res.status}`);
  const data = (await res.json()) as { products?: OffProduct[] };
  return (data.products ?? []).map(fromOff).filter((f): f is Food => f != null);
}

export async function lookupBarcode(code: string): Promise<Food | null> {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${OFF_FIELDS}`;
  const res = await fetchRetry(url, { headers: OFF_HEADERS });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Open Food Facts ${res.status}`);
  const data = (await res.json()) as { status?: number; product?: OffProduct };
  if (data.status === 0 || !data.product) return null;
  return fromOff({ code, ...data.product });
}

// ---------- Combined ----------

/** Searches both databases in parallel; one failing doesn't hide the other. */
export async function searchFoods(
  query: string,
  signal?: AbortSignal,
): Promise<{ foods: Food[]; errors: string[] }> {
  const results = await Promise.allSettled([searchUsda(query, signal), searchOff(query, signal)]);
  const foods: Food[] = [];
  const errors: string[] = [];
  for (const r of results) {
    if (r.status === 'fulfilled') foods.push(...r.value);
    else if ((r.reason as Error)?.name !== 'AbortError') errors.push(String(r.reason?.message ?? r.reason));
  }
  // Interleave so generic foods and branded foods both show near the top.
  const usda = foods.filter((f) => f.source === 'usda');
  const off = foods.filter((f) => f.source === 'off');
  const mixed: Food[] = [];
  for (let i = 0; i < Math.max(usda.length, off.length); i++) {
    if (usda[i]) mixed.push(usda[i]);
    if (off[i]) mixed.push(off[i]);
  }
  // Open Food Facts often has the same product several times; keep the first.
  const seen = new Set<string>();
  const unique = mixed.filter((f) => {
    const key = `${f.name.toLowerCase()}|${(f.brand ?? '').toLowerCase()}|${Math.round(f.nutrients.calories)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { foods: unique, errors };
}

function titleCase(s: string): string {
  if (s !== s.toUpperCase()) return s;
  return s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}
