import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ageFromBirthDate, bmr, KG_PER_LB, plan, rateOptions, tdee } from './tdee.ts';

const man = { sex: 'male' as const, age: 30, heightCm: 180, weightKg: 80 };

test('Mifflin-St Jeor BMR', () => {
  assert.equal(bmr(man), 1780); // 800 + 1125 - 150 + 5
  assert.equal(bmr({ ...man, sex: 'female' }), 1614);
});

test('TDEE applies activity factor', () => {
  assert.equal(Math.round(tdee({ ...man, activity: 'moderate' })), 2759);
});

test('plan: 1 lb/week deficit is ~500 kcal/day and macros add up', () => {
  const p = plan({ ...man, activity: 'moderate', rateKgPerWeek: -1 * KG_PER_LB, units: 'imperial' });
  assert.equal(p.tdee, 2759);
  assert.equal(p.calories, 2260);
  assert.equal(p.protein, 144);
  const macroKcal = p.protein * 4 + p.carbs * 4 + p.fat * 9;
  assert.ok(Math.abs(macroKcal - p.calories) < 10);
  assert.equal(p.warning, undefined);
});

test('plan never goes below a safe floor', () => {
  const p = plan({ sex: 'female', age: 60, heightCm: 150, weightKg: 50, activity: 'sedentary', rateKgPerWeek: -0.9, units: 'metric' });
  assert.equal(p.calories, 1200);
  assert.ok(p.warning);
});

test('rate options include maintain', () => {
  assert.ok(rateOptions('imperial').some((o) => o.kg === 0 && o.label === 'Maintain'));
});

test('age from birth date respects birthday', () => {
  assert.equal(ageFromBirthDate(new Date(1990, 5, 15), new Date(2026, 5, 14)), 35);
  assert.equal(ageFromBirthDate(new Date(1990, 5, 15), new Date(2026, 5, 15)), 36);
});
