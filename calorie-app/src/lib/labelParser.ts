/**
 * Turns the raw OCR text of a nutrition facts label into numbers.
 *
 * OCR output is messy: "0g" is often read as "Og", "1g" as "lg", and the
 * calorie number frequently lands on the line after the word "Calories".
 * Everything returned here is shown to the user for review before saving.
 */

export type ParsedLabel = {
  servingLabel?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  sugar?: number;
  /** milligrams */
  sodium?: number;
  /** Which fields were found, for the review UI. */
  found: string[];
};

const NUM = '(\\d{1,4}(?:[.,]\\d{1,2})?)';
// Up to ~15 chars of filler between a label and its value, but no digits.
const GAP = '[^\\d\\n]{0,15}';

function normalize(raw: string): string {
  return (
    raw
      .replace(/\r/g, '')
      // Common OCR confusions directly before a unit: "Og" -> "0g", "lg" -> "1g".
      .replace(/(^|[\s(])[Oo](?=\s?m?g\b)/g, '$10')
      .replace(/(^|[\s(])[lI|](?=\s?m?g\b)/g, '$11')
      .replace(/(\d)\s+(?=m?g\b)/g, '$1')
      .replace(/[ \t]+/g, ' ')
  );
}

function toNumber(s: string): number {
  return parseFloat(s.replace(',', '.'));
}

function grab(text: string, label: string, unit: 'g' | 'mg'): number | undefined {
  const re = new RegExp(`${label}${GAP}${NUM}\\s?${unit}\\b`, 'i');
  const m = text.match(re);
  return m ? toNumber(m[1]) : undefined;
}

function grabCalories(text: string): number | undefined {
  // "Calories 230" / "Calories\n230" but not "Calories from Fat 70".
  const us = text.match(/calories(?!\s*from)[^\d\n]{0,12}\n?[^\d\n]{0,6}(\d{1,4})(?![\d.]|[ \t]*%)/i);
  if (us) return toNumber(us[1]);
  // EU style: "Energy 1046 kJ / 250 kcal" or "250kcal".
  const kcal = text.match(/(\d{1,4}(?:[.,]\d)?)\s?kcal/i);
  if (kcal) return toNumber(kcal[1]);
  return undefined;
}

function grabServing(text: string): string | undefined {
  const m = text.match(/serving size[:\s]*([^\n]{1,40})/i);
  if (!m) return undefined;
  return (
    m[1]
      .replace(/\s+/g, ' ')
      // OCR often reads "2/3 cup" as "213 cup" and "(55g)" as "(559)".
      .replace(/\b([1-9])[1lI|]([2-9]) (?=cups?|tbsp|tsp|oz|pieces?)/i, '$1/$2 ')
      .replace(/\((\d+)\s?[9q]\)/, '($1g)')
      .trim() || undefined
  );
}

export function parseNutritionLabel(raw: string): ParsedLabel {
  const text = normalize(raw);
  const result: ParsedLabel = {
    servingLabel: grabServing(text),
    calories: grabCalories(text),
    fat: grab(text, 'total fat', 'g') ?? grab(text, '\\bfat', 'g'),
    carbs:
      grab(text, 'total carb(?:ohydrates?|s?\\.?)', 'g') ?? grab(text, 'carbohydrates?', 'g'),
    protein: grab(text, 'protein', 'g'),
    fiber: grab(text, '(?:dietary )?fib(?:er|re)', 'g'),
    sugar: grab(text, 'total sugars?', 'g') ?? grab(text, '(?<!added )sugars?', 'g'),
    sodium: grab(text, 'sodium', 'mg'),
    found: [],
  };
  // EU labels list salt (g) rather than sodium: sodium = salt / 2.5.
  if (result.sodium == null) {
    const salt = grab(text, 'salt', 'g');
    if (salt != null) result.sodium = Math.round((salt / 2.5) * 1000);
  }
  result.found = (Object.keys(result) as (keyof ParsedLabel)[]).filter(
    (k) => k !== 'found' && result[k] != null,
  );
  return result;
}
