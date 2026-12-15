import type { Nutrients } from './types';

export function dateKey(d: Date = new Date()): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function shiftDate(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + days));
}

export function formatDate(key: string): string {
  const today = dateKey();
  if (key === today) return 'Today';
  if (key === shiftDate(today, -1)) return 'Yesterday';
  if (key === shiftDate(today, 1)) return 'Tomorrow';
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function scale(n: Nutrients, servings: number): Nutrients {
  const s = (v?: number) => (v == null ? undefined : v * servings);
  return {
    calories: n.calories * servings,
    protein: n.protein * servings,
    carbs: n.carbs * servings,
    fat: n.fat * servings,
    fiber: s(n.fiber),
    sugar: s(n.sugar),
    sodium: s(n.sodium),
  };
}

export function round(v: number | undefined, digits = 0): string {
  if (v == null || Number.isNaN(v)) return '–';
  const f = 10 ** digits;
  return String(Math.round(v * f) / f);
}
