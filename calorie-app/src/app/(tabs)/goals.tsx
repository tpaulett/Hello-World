import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { ask, notify } from '../../lib/dialog';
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
  const { goals, setGoals, healthSync, setHealthSync, exportData, importData, entries } = useStore();
  const [form, setForm] = useState<Record<keyof Goals, string>>(toForm(goals));
  useEffect(() => setForm(toForm(goals)), [goals]);

  const save = () => {
    const next = {} as Goals;
    for (const f of FIELDS) {
      const v = Number(form[f.key]);
      if (!Number.isFinite(v) || v <= 0) return notify('Check your goals', `${f.label} must be a positive number.`);
      next[f.key] = Math.round(v);
    }
    setGoals(next);
    notify('Saved', 'Your daily goals were updated.');
  };

  const toggleHealth = async (on: boolean) => {
    if (!on) return setHealthSync(false);
    if (!health.available()) {
      return notify('Apple Health unavailable', 'Apple Health works in the installed iPhone app, not in Expo Go or on Android.');
    }
    try {
      await health.connect();
      setHealthSync(true);
    } catch (e) {
      notify('Could not connect', String((e as Error).message));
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

        {Platform.OS === 'web' && (
          <View style={ui.card}>
            <Text style={ui.h2}>Backup</Text>
            <Text style={[ui.muted, { marginTop: 6 }]}>
              Your diary is stored only in this browser ({entries.length} entries). Save a backup now and then, e.g. to Files or
              iCloud Drive, in case browser data gets cleared.
            </Text>
            <View style={[ui.row, { gap: 10, marginTop: 12 }]}>
              <Pressable style={[ui.button, { flex: 1 }]} onPress={() => downloadBackup(exportData())}>
                <Text style={ui.buttonText}>Save backup</Text>
              </Pressable>
              <Pressable
                style={[ui.button, { flex: 1, backgroundColor: colors.primarySoft }]}
                onPress={async () => {
                  const text = await pickFile();
                  if (text == null) return;
                  if (!(await ask('Restore backup?', 'This replaces everything currently in the app.', 'Restore'))) return;
                  try {
                    importData(text);
                    notify('Restored', 'Your backup was loaded.');
                  } catch (e) {
                    notify('Restore failed', String((e as Error).message));
                  }
                }}
              >
                <Text style={[ui.buttonText, { color: colors.primary }]}>Restore</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function downloadBackup(json: string) {
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `calorie-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function pickFile(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      file.text().then(resolve, () => resolve(null));
    };
    input.click();
  });
}

function toForm(g: Goals): Record<keyof Goals, string> {
  return { calories: String(g.calories), protein: String(g.protein), carbs: String(g.carbs), fat: String(g.fat) };
}
