import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { colors, ui } from '../../components/theme';
import * as health from '../../lib/health';
import { useStore } from '../../lib/store';
import type { Goals } from '../../lib/types';

const FIELDS: { key: keyof Goals; label: string; unit: string }[] = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Carbohydrates', unit: 'g' },
  { key: 'fat', label: 'Fat', unit: 'g' },
];

export default function GoalsScreen() {
  const { goals, setGoals, healthSync, setHealthSync } = useStore();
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

  const toggleHealth = async (on: boolean) => {
    if (!on) return setHealthSync(false);
    if (!health.available()) {
      return Alert.alert('Apple Health unavailable', 'Apple Health works in the installed iPhone app, not in Expo Go or on Android.');
    }
    try {
      await health.connect();
      setHealthSync(true);
    } catch (e) {
      Alert.alert('Could not connect', String((e as Error).message));
    }
  };

  return (
    <KeyboardAvoidingView style={ui.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled">
        {Platform.OS === 'ios' && (
          <View style={ui.card}>
            <View style={[ui.row, { justifyContent: 'space-between' }]}>
              <Text style={ui.h2}>Apple Health</Text>
              <Switch value={healthSync} onValueChange={toggleHealth} trackColor={{ true: colors.primary }} />
            </View>
            <Text style={[ui.muted, { marginTop: 6 }]}>
              Adds the active calories you burn (workouts, steps) to your daily budget. If Health shows 0, check Settings → Health →
              Data Access & Devices → Calorie Tracker.
            </Text>
          </View>
        )}

        <Pressable style={ui.card} onPress={() => router.push('/tdee')}>
          <View style={[ui.row, { justifyContent: 'space-between' }]}>
            <View style={{ flex: 1 }}>
              <Text style={ui.h2}>TDEE calculator</Text>
              <Text style={[ui.muted, { marginTop: 4 }]}>Work out your calorie and macro goals from your body and activity.</Text>
            </View>
            <Text style={{ color: colors.primary, fontSize: 24 }}>›</Text>
          </View>
        </Pressable>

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
