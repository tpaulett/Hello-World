import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ask, askNumber } from '../../lib/dialog';
import { colors, ui } from '../../components/theme';
import { caloriesBurned, type Burned } from '../../lib/health';
import { useStore } from '../../lib/store';
import { MEAL_LABELS, MEALS, type Meal } from '../../lib/types';
import { dateKey, formatDate, round, scale, shiftDate } from '../../lib/util';

// iPhone Safari turns a long press into text selection, so the web uses a tap.
const tapToRemove = Platform.OS === 'web';

export default function DiaryScreen() {
  const { entries, goals, removeEntry, healthSync, exercise: exerciseLog, setExercise } = useStore();
  const [date, setDate] = useState(dateKey());
  const [burned, setBurned] = useState<Burned | null>(null);

  // Re-read Apple Health whenever the screen is shown or the day changes.
  useFocusEffect(
    useCallback(() => {
      if (!healthSync) {
        setBurned(null);
        return;
      }
      let live = true;
      caloriesBurned(date)
        .then((b) => live && setBurned(b))
        .catch(() => live && setBurned(null));
      return () => {
        live = false;
      };
    }, [healthSync, date]),
  );

  const day = useMemo(() => entries.filter((e) => e.date === date), [entries, date]);
  const totals = useMemo(
    () =>
      day.reduce(
        (t, e) => {
          const n = scale(e.food.nutrients, e.servings);
          return {
            calories: t.calories + n.calories,
            protein: t.protein + n.protein,
            carbs: t.carbs + n.carbs,
            fat: t.fat + n.fat,
          };
        },
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
      ),
    [day],
  );
  const manualExercise = exerciseLog[date] ?? 0;
  const fromHealth = healthSync && burned != null;
  const exercise = fromHealth ? burned.active : manualExercise;
  const remaining = goals.calories - totals.calories + exercise;

  const addFood = (meal: Meal) => router.push({ pathname: '/add', params: { meal, date } });

  const confirmDelete = async (id: string, name: string) => {
    if (await ask('Remove entry?', name, 'Remove', 'Cancel', true)) removeEntry(id);
  };

  const editExercise = async () => {
    const kcal = await askNumber(
      'Exercise calories',
      'Active calories burned. On iPhone, check the Move ring in the Fitness app.',
      manualExercise || undefined,
    );
    if (kcal != null) setExercise(date, Math.round(kcal));
  };

  return (
    <ScrollView style={ui.screen} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={[ui.row, styles.dateBar]}>
        <Pressable hitSlop={12} onPress={() => setDate(shiftDate(date, -1))}>
          <Text style={styles.arrow}>‹</Text>
        </Pressable>
        <Pressable onPress={() => setDate(dateKey())}>
          <Text style={styles.date}>{formatDate(date)}</Text>
        </Pressable>
        <Pressable hitSlop={12} onPress={() => setDate(shiftDate(date, 1))}>
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      </View>

      <View style={ui.card}>
        <Text style={ui.muted}>Calories remaining</Text>
        <View style={[ui.row, { justifyContent: 'space-between', marginTop: 8 }]}>
          <Stat value={goals.calories} label="Goal" />
          <Text style={styles.op}>−</Text>
          <Stat value={totals.calories} label="Food" />
          <Text style={styles.op}>+</Text>
          <Pressable onPress={fromHealth ? undefined : editExercise} hitSlop={8}>
            <Stat value={exercise} label={fromHealth ? 'Exercise' : 'Exercise ✎'} />
          </Pressable>
          <Text style={styles.op}>=</Text>
          <Stat value={remaining} label="Remaining" color={remaining < 0 ? colors.danger : colors.primary} big />
        </View>
        <Bar value={totals.calories} goal={goals.calories + exercise} color={colors.primary} />
        {burned && (
          <Text style={[ui.muted, { marginTop: 8 }]}>
            Apple Health: {round(burned.active)} active + {round(burned.resting)} resting = {round(burned.active + burned.resting)} kcal burned
          </Text>
        )}
        <View style={[ui.row, { marginTop: 14, gap: 12 }]}>
          <Macro label="Protein" value={totals.protein} goal={goals.protein} color={colors.protein} />
          <Macro label="Carbs" value={totals.carbs} goal={goals.carbs} color={colors.carbs} />
          <Macro label="Fat" value={totals.fat} goal={goals.fat} color={colors.fat} />
        </View>
      </View>

      {MEALS.map((meal) => {
        const items = day.filter((e) => e.meal === meal);
        const kcal = items.reduce((s, e) => s + e.food.nutrients.calories * e.servings, 0);
        return (
          <View key={meal} style={ui.card}>
            <View style={[ui.row, { justifyContent: 'space-between' }]}>
              <Text style={ui.h2}>{MEAL_LABELS[meal]}</Text>
              <Text style={ui.muted}>{round(kcal)} kcal</Text>
            </View>
            {items.map((e) => (
              <Pressable
                key={e.id}
                onPress={tapToRemove ? () => confirmDelete(e.id, e.food.name) : undefined}
                onLongPress={() => confirmDelete(e.id, e.food.name)}
                style={styles.entry}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.entryName} numberOfLines={1}>
                    {e.food.name}
                  </Text>
                  <Text style={ui.muted} numberOfLines={1}>
                    {[e.food.brand, `${round(e.servings, 2)} × ${e.food.servingLabel}`].filter(Boolean).join(' · ')}
                  </Text>
                </View>
                <Text style={styles.entryKcal}>{round(e.food.nutrients.calories * e.servings)}</Text>
              </Pressable>
            ))}
            <Pressable onPress={() => addFood(meal)} style={styles.addBtn}>
              <Text style={styles.addText}>+ Add food</Text>
            </Pressable>
          </View>
        );
      })}
      {day.length > 0 && <Text style={[ui.muted, { textAlign: 'center', marginTop: 16 }]}>{tapToRemove ? 'Tap' : 'Long-press'} an entry to remove it</Text>}
    </ScrollView>
  );
}

function Stat({ value, label, color, big }: { value: number; label: string; color?: string; big?: boolean }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: big ? 26 : 20, fontWeight: '700', color: color ?? colors.text }}>{round(value)}</Text>
      <Text style={ui.muted}>{label}</Text>
    </View>
  );
}

function Bar({ value, goal, color }: { value: number; goal: number; color: string }) {
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  return (
    <View style={styles.barTrack}>
      <View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: value > goal ? colors.danger : color }]} />
    </View>
  );
}

function Macro({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[ui.muted, { color }]}>{label}</Text>
      <Text style={{ fontWeight: '600', color: colors.text }}>
        {round(value)} / {goal} g
      </Text>
      <Bar value={value} goal={goal} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  dateBar: { justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 16 },
  arrow: { fontSize: 32, color: colors.primary, paddingHorizontal: 8 },
  date: { fontSize: 18, fontWeight: '700', color: colors.text },
  op: { fontSize: 18, color: colors.muted },
  barTrack: { height: 6, backgroundColor: colors.border, borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  entryName: { fontSize: 15, color: colors.text, fontWeight: '500' },
  entryKcal: { fontSize: 15, color: colors.text, marginLeft: 12 },
  addBtn: { paddingTop: 12 },
  addText: { color: colors.primary, fontWeight: '700' },
});
