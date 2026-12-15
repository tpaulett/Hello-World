import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { notify } from '../lib/dialog';
import { colors, ui } from '../components/theme';
import * as health from '../lib/health';
import { useStore } from '../lib/store';
import {
  ACTIVITY,
  ageFromBirthDate,
  CM_PER_IN,
  KG_PER_LB,
  plan,
  rateOptions,
  type ActivityKey,
  type Profile,
  type Sex,
  type Units,
} from '../lib/tdee';

type Form = {
  units: Units;
  sex: Sex;
  age: string;
  weight: string; // lb or kg
  heightFt: string;
  heightIn: string;
  heightCm: string;
  activity: ActivityKey;
  rateKg: number;
};

function toForm(p?: Profile): Form {
  const units = p?.units ?? 'imperial';
  const totalIn = p ? p.heightCm / CM_PER_IN : 0;
  return {
    units,
    sex: p?.sex ?? 'male',
    age: p ? String(p.age) : '',
    weight: p ? String(Math.round(units === 'imperial' ? p.weightKg / KG_PER_LB : p.weightKg)) : '',
    heightFt: p ? String(Math.floor(totalIn / 12)) : '',
    heightIn: p ? String(Math.round(totalIn % 12)) : '',
    heightCm: p ? String(Math.round(p.heightCm)) : '',
    activity: p?.activity ?? 'sedentary',
    rateKg: p?.rateKgPerWeek ?? 0,
  };
}

function toProfile(f: Form): Profile | null {
  const n = (s: string) => Number(s.replace(',', '.'));
  const age = n(f.age);
  const weightKg = f.units === 'imperial' ? n(f.weight) * KG_PER_LB : n(f.weight);
  const heightCm =
    f.units === 'imperial' ? (n(f.heightFt || '0') * 12 + n(f.heightIn || '0')) * CM_PER_IN : n(f.heightCm);
  if (!(age >= 13 && age <= 100) || !(weightKg > 25 && weightKg < 400) || !(heightCm > 100 && heightCm < 250)) return null;
  return { sex: f.sex, age, weightKg, heightCm, activity: f.activity, rateKgPerWeek: f.rateKg, units: f.units };
}

export default function TdeeScreen() {
  const { profile, setProfile, setGoals, healthSync } = useStore();
  const [form, setForm] = useState<Form>(() => toForm(profile));
  const [measured, setMeasured] = useState<number | null>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const p = useMemo(() => toProfile(form), [form]);
  const result = p ? plan(p) : null;

  useEffect(() => {
    if (healthSync) health.averageDailyBurn(14).then(setMeasured).catch(() => setMeasured(null));
  }, [healthSync]);

  const switchUnits = (units: Units) => {
    if (units === form.units) return;
    const cur = toProfile(form);
    setForm(cur ? toForm({ ...cur, units }) : { ...form, units });
  };

  const fillFromHealth = async () => {
    if (!health.available()) return notify('Apple Health unavailable', 'Apple Health needs the installed iPhone app (not Expo Go).');
    await health.connect();
    const h = await health.profile();
    if (!h.weightKg && !h.heightCm && !h.birthDate && !h.sex) {
      return notify('Nothing found', 'Apple Health had no weight, height, age or sex to share. Check Settings → Health → Data Access.');
    }
    const cur = toProfile(form);
    const next: Profile = {
      sex: h.sex ?? form.sex,
      age: h.birthDate ? ageFromBirthDate(h.birthDate) : Number(form.age) || 30,
      weightKg: h.weightKg ?? cur?.weightKg ?? 70,
      heightCm: h.heightCm ?? cur?.heightCm ?? 170,
      activity: form.activity,
      rateKgPerWeek: form.rateKg,
      units: form.units,
    };
    setForm(toForm(next));
  };

  const apply = () => {
    if (!p || !result) return notify('Missing details', 'Enter your age, height and weight.');
    setProfile(p);
    setGoals({ calories: result.calories, protein: result.protein, carbs: result.carbs, fat: result.fat });
    router.back();
  };

  return (
    <KeyboardAvoidingView style={ui.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={ui.card}>
          <View style={[ui.row, { justifyContent: 'space-between' }]}>
            <Segment options={[['imperial', 'lb / ft'], ['metric', 'kg / cm']]} value={form.units} onChange={switchUnits} />
            {Platform.OS === 'ios' && (
              <Pressable onPress={fillFromHealth}>
                <Text style={{ color: colors.primary, fontWeight: '600' }}>Fill from Health</Text>
              </Pressable>
            )}
          </View>

          <Label>Sex</Label>
          <Segment options={[['male', 'Male'], ['female', 'Female']]} value={form.sex} onChange={(v) => set('sex', v)} />

          <Label>Age</Label>
          <TextInput style={ui.input} keyboardType="number-pad" value={form.age} onChangeText={(t) => set('age', t)} placeholder="years" />

          <Label>Height</Label>
          {form.units === 'imperial' ? (
            <View style={[ui.row, { gap: 8 }]}>
              <TextInput style={[ui.input, { flex: 1 }]} keyboardType="number-pad" value={form.heightFt} onChangeText={(t) => set('heightFt', t)} placeholder="ft" />
              <TextInput style={[ui.input, { flex: 1 }]} keyboardType="number-pad" value={form.heightIn} onChangeText={(t) => set('heightIn', t)} placeholder="in" />
            </View>
          ) : (
            <TextInput style={ui.input} keyboardType="number-pad" value={form.heightCm} onChangeText={(t) => set('heightCm', t)} placeholder="cm" />
          )}

          <Label>Weight</Label>
          <TextInput
            style={ui.input}
            keyboardType="decimal-pad"
            value={form.weight}
            onChangeText={(t) => set('weight', t)}
            placeholder={form.units === 'imperial' ? 'lb' : 'kg'}
          />
        </View>

        <View style={ui.card}>
          <Text style={ui.h2}>Activity level</Text>
          {healthSync && (
            <Text style={[ui.muted, { marginTop: 4 }]}>
              Apple Health adds your workouts each day, so pick Sedentary here to avoid counting exercise twice.
            </Text>
          )}
          {ACTIVITY.map((a) => (
            <Pressable key={a.key} onPress={() => set('activity', a.key)} style={[styles.option, form.activity === a.key && styles.optionOn]}>
              <Text style={{ fontWeight: '600', color: colors.text }}>{a.label}</Text>
              <Text style={ui.muted}>{a.desc}</Text>
            </Pressable>
          ))}
        </View>

        <View style={ui.card}>
          <Text style={ui.h2}>Goal</Text>
          <View style={[ui.row, { flexWrap: 'wrap', gap: 6, marginTop: 8 }]}>
            {rateOptions(form.units).map((o) => (
              <Pressable key={o.label} onPress={() => set('rateKg', o.kg)} style={[styles.chip, Math.abs(form.rateKg - o.kg) < 0.01 && styles.chipOn]}>
                <Text style={{ color: Math.abs(form.rateKg - o.kg) < 0.01 ? 'white' : colors.text, fontWeight: '600' }}>{o.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {result && (
          <View style={ui.card}>
            <Row label="BMR (at rest)" value={`${result.bmr} kcal`} />
            <Row label="TDEE (maintenance)" value={`${result.tdee} kcal`} />
            {measured != null && <Row label="Apple Health avg, last 14 days" value={`${Math.round(measured)} kcal`} />}
            <View style={styles.divider} />
            <Row label="Daily calorie goal" value={`${result.calories} kcal`} strong />
            <Row label="Protein" value={`${result.protein} g`} />
            <Row label="Carbs" value={`${result.carbs} g`} />
            <Row label="Fat" value={`${result.fat} g`} />
            {result.warning && <Text style={{ color: colors.danger, marginTop: 8 }}>{result.warning}</Text>}
            <Text style={[ui.muted, { marginTop: 10 }]}>
              Estimates from the Mifflin-St Jeor equation. Adjust after 2–3 weeks based on your actual weight trend. Not medical advice.
            </Text>
          </View>
        )}

        <View style={{ padding: 16 }}>
          <Pressable style={[ui.button, !result && { opacity: 0.5 }]} onPress={apply}>
            <Text style={ui.buttonText}>Use these as my goals</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Label({ children }: { children: string }) {
  return <Text style={[ui.muted, { marginTop: 14, marginBottom: 6 }]}>{children}</Text>;
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  const style = { color: colors.text, fontSize: strong ? 18 : 15, fontWeight: strong ? ('700' as const) : ('400' as const) };
  return (
    <View style={[ui.row, { justifyContent: 'space-between', marginTop: 6 }]}>
      <Text style={style}>{label}</Text>
      <Text style={style}>{value}</Text>
    </View>
  );
}

function Segment<T extends string>({ options, value, onChange }: { options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={[ui.row, styles.segment]}>
      {options.map(([v, label]) => (
        <Pressable key={v} onPress={() => onChange(v)} style={[styles.segItem, value === v && styles.segOn]}>
          <Text style={{ color: value === v ? 'white' : colors.text, fontWeight: '600' }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  segment: { backgroundColor: colors.bg, borderRadius: 10, padding: 3, alignSelf: 'flex-start' },
  segItem: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  segOn: { backgroundColor: colors.primary },
  option: { marginTop: 8, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  optionOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, backgroundColor: colors.bg },
  chipOn: { backgroundColor: colors.primary },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: 10 },
});
