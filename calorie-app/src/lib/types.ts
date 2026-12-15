/** Nutrients for ONE serving. Grams unless noted; sodium is in milligrams. */
export type Nutrients = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
};

export type FoodSource = 'usda' | 'off' | 'label' | 'manual';

export type Food = {
  id: string;
  name: string;
  brand?: string;
  /** Human readable serving, e.g. "1 cup (55 g)" or "100 g". */
  servingLabel: string;
  nutrients: Nutrients;
  source: FoodSource;
  barcode?: string;
};

export const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'] as const;
export type Meal = (typeof MEALS)[number];

export const MEAL_LABELS: Record<Meal, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snacks: 'Snacks',
};

export type LogEntry = {
  id: string;
  /** Local date key, YYYY-MM-DD. */
  date: string;
  meal: Meal;
  food: Food;
  servings: number;
  createdAt: number;
};

export type Goals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

/** A food the user is about to log; filled by search, barcode or label scan. */
export type Draft = {
  food: Food;
  meal: Meal;
  date: string;
  /** Set when values came from OCR and should be double-checked. */
  needsReview?: boolean;
};
