import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { ui } from '../../components/theme';
import { useStore } from '../../lib/store';
import type { Goals } from '../../lib/types';

const FIELDS: { key: keyof Goals; label: string; unit: string }[] = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Carbohydrates', unit: 'g' },
  { key: 'fat', label: 'Fat', unit: 'g' },
];

export default function GoalsScreen() {
  const { goals, setGoals } = useStore();
  const [form, setForm] = useState<Record<keyof Goals, string>>(toForm(goals));
  useEffect(() => setForm(toForm(goals)), [goals]);

  const save = () => {
    const next = {} as Goals;
    for (const f of FIELDS) {
      const v = Number(form[f.key]);
      if (!Number.isFinite(v) || v <= 0) return Alert.alert('Check your goals', `${f.label} must be a positive number.`);
      next[f.key] = Math.round(v);
    }
    setGoals(next);
    Alert.alert('Saved', 'Your daily goals were updated.');
  };

  return (
    <KeyboardAvoidingView style={ui.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <View style={ui.card}>
          <Text style={ui.h2}>Daily goals</Text>
          {FIELDS.map((f) => (
            <View key={f.key} style={{ marginTop: 14 }}>
              <Text style={[ui.muted, { marginBottom: 6 }]}>
                {f.label} ({f.unit})
              </Text>
              <TextInput
                style={ui.input}
                keyboardType="number-pad"
                value={form[f.key]}
                onChangeText={(t) => setForm((s) => ({ ...s, [f.key]: t }))}
              />
            </View>
          ))}
          <Text style={[ui.muted, { marginTop: 12 }]}>
            Macro calories: {Number(form.protein) * 4 + Number(form.carbs) * 4 + Number(form.fat) * 9 || 0} kcal
          </Text>
          <Pressable style={[ui.button, { marginTop: 16 }]} onPress={save}>
            <Text style={ui.buttonText}>Save goals</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function toForm(g: Goals): Record<keyof Goals, string> {
  return { calories: String(g.calories), protein: String(g.protein), carbs: String(g.carbs), fat: String(g.fat) };
}
