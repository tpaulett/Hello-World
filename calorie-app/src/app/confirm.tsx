import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { notify } from '../lib/dialog';
import { colors, ui } from '../components/theme';
import { useStore } from '../lib/store';
import { MEAL_LABELS, MEALS, type Meal, type Nutrients } from '../lib/types';
import { round, uid } from '../lib/util';

type NumKey = 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber' | 'sugar' | 'sodium';
const NUM_FIELDS: { key: NumKey; label: string; unit: string }[] = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Carbs', unit: 'g' },
  { key: 'fat', label: 'Fat', unit: 'g' },
  { key: 'fiber', label: 'Fiber', unit: 'g' },
  { key: 'sugar', label: 'Sugar', unit: 'g' },
  { key: 'sodium', label: 'Sodium', unit: 'mg' },
];

const str = (v?: number) => (v == null ? '' : String(Math.round(v * 10) / 10));

export default function ConfirmScreen() {
  const { draft, addEntry, setDraft } = useStore();
  const [name, setName] = useState(draft?.food.name ?? '');
  const [serving, setServing] = useState(draft?.food.servingLabel ?? '1 serving');
  const [servings, setServings] = useState('1');
  const [meal, setMeal] = useState<Meal>(draft?.meal ?? 'snacks');
  const [nums, setNums] = useState<Record<NumKey, string>>(() => {
    const n = draft?.food.nutrients;
    return Object.fromEntries(NUM_FIELDS.map((f) => [f.key, str(n?.[f.key])])) as Record<NumKey, string>;
  });

  if (!draft) {
    return (
      <View style={[ui.screen, { padding: 24 }]}>
        <Text style={ui.muted}>Nothing to review.</Text>
      </View>
    );
  }

  // Search results are trusted values; scanned and manual ones are editable.
  const editable = draft.food.source === 'label' || draft.food.source === 'manual';
  const count = Number(servings.replace(',', '.'));
  const val = (k: NumKey) => {
    const v = nums[k].trim() === '' ? undefined : Number(nums[k].replace(',', '.'));
    return v != null && Number.isFinite(v) ? v : undefined;
  };

  const save = () => {
    if (!name.trim()) return notify('Name required', 'Give this food a name.');
    if (!Number.isFinite(count) || count <= 0) return notify('Check servings', 'Servings must be more than 0.');
    const calories = val('calories');
    if (calories == null) return notify('Calories required', 'Enter the calories per serving.');
    const nutrients: Nutrients = {
      calories,
      protein: val('protein') ?? 0,
      carbs: val('carbs') ?? 0,
      fat: val('fat') ?? 0,
      fiber: val('fiber'),
      sugar: val('sugar'),
      sodium: val('sodium'),
    };
    addEntry({
      id: uid(),
      date: draft.date,
      meal,
      servings: count,
      createdAt: Date.now(),
      food: { ...draft.food, name: name.trim(), servingLabel: serving.trim() || '1 serving', nutrients },
    });
    setDraft(null);
    router.dismissTo('/');
  };

  return (
    <KeyboardAvoidingView style={ui.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
        {draft.needsReview && (
          <View style={[ui.card, { backgroundColor: '#FFF7E6', borderColor: '#F5D49A' }]}>
            <Text style={{ color: '#8A5A00' }}>Read from the label photo. Check each number against the package before saving.</Text>
          </View>
        )}

        <View style={ui.card}>
          <Field label="Name">
            <TextInput style={ui.input} value={name} onChangeText={setName} placeholder="e.g. Granola bar" />
          </Field>
          {draft.food.brand && <Text style={[ui.muted, { marginTop: 4 }]}>{draft.food.brand}</Text>}
          <Field label="Serving size">
            <TextInput style={[ui.input, !editable && styles.readonly]} value={serving} onChangeText={setServing} editable={editable} />
          </Field>
          <Field label="Number of servings">
            <TextInput style={ui.input} value={servings} onChangeText={setServings} keyboardType="decimal-pad" selectTextOnFocus />
          </Field>
          <Text style={[ui.muted, { marginTop: 10 }]}>Meal</Text>
          <View style={[ui.row, { gap: 6, marginTop: 6, flexWrap: 'wrap' }]}>
            {MEALS.map((m) => (
              <Pressable key={m} onPress={() => setMeal(m)} style={[styles.chip, meal === m && styles.chipOn]}>
                <Text style={{ color: meal === m ? 'white' : colors.text, fontWeight: '600' }}>{MEAL_LABELS[m]}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={ui.card}>
          <View style={[ui.row, { justifyContent: 'space-between' }]}>
            <Text style={ui.h2}>Per serving</Text>
            {Number.isFinite(count) && count !== 1 && (
              <Text style={ui.muted}>Total: {round((val('calories') ?? 0) * count)} kcal</Text>
            )}
          </View>
          {NUM_FIELDS.map((f) => (
            <View key={f.key} style={[ui.row, styles.numRow]}>
              <Text style={{ flex: 1, color: colors.text }}>{f.label}</Text>
              <TextInput
                style={[ui.input, styles.numInput, !editable && styles.readonly]}
                value={nums[f.key]}
                onChangeText={(t) => setNums((s) => ({ ...s, [f.key]: t }))}
                editable={editable}
                keyboardType="decimal-pad"
                placeholder="–"
              />
              <Text style={[ui.muted, { width: 36, marginLeft: 6 }]}>{f.unit}</Text>
            </View>
          ))}
        </View>

        <View style={{ padding: 16 }}>
          <Pressable style={ui.button} onPress={save}>
            <Text style={ui.buttonText}>Add to {MEAL_LABELS[meal]}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: 10 }}>
      <Text style={[ui.muted, { marginBottom: 6 }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  readonly: { backgroundColor: colors.bg, color: colors.muted },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, backgroundColor: colors.bg },
  chipOn: { backgroundColor: colors.primary },
  numRow: { marginTop: 8 },
  numInput: { width: 100, textAlign: 'right', paddingVertical: 8 },
});
