/**
 * TDEE (total daily energy expenditure) using the Mifflin-St Jeor equation,
 * the most accurate of the common formulas for most adults.
 */

export type Sex = 'male' | 'female';
export type Units = 'imperial' | 'metric';
export type ActivityKey = 'sedentary' | 'light' | 'moderate' | 'very' | 'extra';

export const ACTIVITY: { key: ActivityKey; label: string; desc: string; factor: number }[] = [
  { key: 'sedentary', label: 'Sedentary', desc: 'Desk job, little or no exercise', factor: 1.2 },
  { key: 'light', label: 'Lightly active', desc: 'Exercise 1–3 days/week', factor: 1.375 },
  { key: 'moderate', label: 'Moderately active', desc: 'Exercise 3–5 days/week', factor: 1.55 },
  { key: 'very', label: 'Very active', desc: 'Hard exercise 6–7 days/week', factor: 1.725 },
  { key: 'extra', label: 'Extra active', desc: 'Physical job plus training', factor: 1.9 },
];

export type Profile = {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: ActivityKey;
  /** Negative to lose weight, e.g. -0.45 kg ≈ -1 lb per week. */
  rateKgPerWeek: number;
  units: Units;
};

export const KG_PER_LB = 0.45359237;
export const CM_PER_IN = 2.54;
/** Energy in 1 kg of body weight change (≈3500 kcal per lb). */
const KCAL_PER_KG = 7700;

export function bmr(p: Pick<Profile, 'sex' | 'age' | 'heightCm' | 'weightKg'>): number {
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  return base + (p.sex === 'male' ? 5 : -161);
}

export function tdee(p: Pick<Profile, 'sex' | 'age' | 'heightCm' | 'weightKg' | 'activity'>): number {
  const factor = ACTIVITY.find((a) => a.key === p.activity)?.factor ?? 1.2;
  return bmr(p) * factor;
}

export type Plan = {
  bmr: number;
  tdee: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Set when the target was raised to a safe minimum. */
  warning?: string;
};

export function plan(p: Profile): Plan {
  const b = bmr(p);
  const t = tdee(p);
  let calories = t + (p.rateKgPerWeek * KCAL_PER_KG) / 7;
  let warning: string | undefined;
  const floor = p.sex === 'male' ? 1500 : 1200;
  if (calories < floor) {
    calories = floor;
    warning = `Raised to ${floor} kcal, the usual minimum without medical supervision. Consider a slower rate.`;
  }
  calories = Math.round(calories / 10) * 10;
  // Protein ~1.8 g/kg (≈0.8 g/lb), fat ~28% of calories, carbs fill the rest.
  const protein = Math.round(p.weightKg * 1.8);
  const fat = Math.round((calories * 0.28) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  return { bmr: Math.round(b), tdee: Math.round(t), calories, protein, carbs, fat, warning };
}

/** Weekly rate choices, shown in the user's units. */
export function rateOptions(units: Units): { label: string; kg: number }[] {
  if (units === 'imperial') {
    return [-2, -1.5, -1, -0.5, 0, 0.5, 1].map((lb) => ({
      label: lb === 0 ? 'Maintain' : `${lb > 0 ? 'Gain' : 'Lose'} ${Math.abs(lb)} lb/wk`,
      kg: lb * KG_PER_LB,
    }));
  }
  return [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5].map((kg) => ({
    label: kg === 0 ? 'Maintain' : `${kg > 0 ? 'Gain' : 'Lose'} ${Math.abs(kg)} kg/wk`,
    kg,
  }));
}

export function ageFromBirthDate(dob: Date, now = new Date()): number {
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age;
}
