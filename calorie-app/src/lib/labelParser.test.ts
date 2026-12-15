import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNutritionLabel } from './labelParser.ts';

test('standard US label, calories on the next line', () => {
  const text = `Nutrition Facts
8 servings per container
Serving size 2/3 cup (55g)
Amount per serving
Calories
230
% Daily Value*
Total Fat 8g 10%
Saturated Fat 1g 5%
Trans Fat Og
Cholesterol Omg 0%
Sodium 160mg 7%
Total Carbohydrate 37g 13%
Dietary Fiber 4g 14%
Total Sugars 12g
Includes 10g Added Sugars 20%
Protein 3g`;
  const r = parseNutritionLabel(text);
  assert.equal(r.servingLabel, '2/3 cup (55g)');
  assert.equal(r.calories, 230);
  assert.equal(r.fat, 8);
  assert.equal(r.sodium, 160);
  assert.equal(r.carbs, 37);
  assert.equal(r.fiber, 4);
  assert.equal(r.sugar, 12);
  assert.equal(r.protein, 3);
});

test('ignores "Calories from Fat" and fixes OCR letter/digit mixups', () => {
  const text = `Serving Size 1 bar (40 g)
Calories from Fat 70
Calories 190
Total Fat 7 g
Total Carb. 27g
Sugars lg
Protein Og`;
  const r = parseNutritionLabel(text);
  assert.equal(r.calories, 190);
  assert.equal(r.fat, 7);
  assert.equal(r.carbs, 27);
  assert.equal(r.sugar, 1);
  assert.equal(r.protein, 0);
});

test('EU label with kcal and salt', () => {
  const text = `Nutrition per 100g
Energy 1046kJ / 250kcal
Fat 9,5g
of which saturates 2.1g
Carbohydrate 30g
of which sugars 4.2g
Fibre 3g
Protein 11g
Salt 1.0g`;
  const r = parseNutritionLabel(text);
  assert.equal(r.calories, 250);
  assert.equal(r.fat, 9.5);
  assert.equal(r.carbs, 30);
  assert.equal(r.sugar, 4.2);
  assert.equal(r.fiber, 3);
  assert.equal(r.protein, 11);
  assert.equal(r.sodium, 400);
});

test('returns empty result for unrelated text', () => {
  const r = parseNutritionLabel('hello world');
  assert.deepEqual(r.found, []);
});

test('repairs common OCR errors in the serving size', () => {
  const r = parseNutritionLabel('Serving size 213 cup (559)\nCalories 230');
  assert.equal(r.servingLabel, '2/3 cup (55g)');
  assert.equal(parseNutritionLabel('Serving Size 1 bar (40 g)').servingLabel, '1 bar (40g)');
});
