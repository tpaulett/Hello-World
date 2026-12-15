import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, ui } from '../components/theme';
import { searchFoods } from '../lib/foodApi';
import { useStore } from '../lib/store';
import { MEALS, type Food, type Meal } from '../lib/types';
import { dateKey, round, uid } from '../lib/util';

export default function AddFoodScreen() {
  const params = useLocalSearchParams<{ meal?: string; date?: string }>();
  const meal: Meal = MEALS.includes(params.meal as Meal) ? (params.meal as Meal) : 'snacks';
  const date = params.date ?? dateKey();
  const { recents, setDraft } = useStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Food[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setError(null);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const { foods, errors } = await searchFoods(q, ctrl.signal);
        if (ctrl.signal.aborted) return;
        setResults(foods);
        setError(foods.length === 0 && errors.length ? `Search failed: ${errors.join(', ')}` : null);
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 400);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  const pick = (food: Food) => {
    setDraft({ food, meal, date });
    router.push('/confirm');
  };

  const quickAdd = () =>
    pick({
      id: `manual-${uid()}`,
      name: '',
      servingLabel: '1 serving',
      nutrients: { calories: 0, protein: 0, carbs: 0, fat: 0 },
      source: 'manual',
    });

  const showingRecents = query.trim().length < 2;
  const list = showingRecents ? recents : results;

  return (
    <View style={ui.screen}>
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <TextInput
          style={ui.input}
          placeholder="Search foods, e.g. banana or Cheerios"
          value={query}
          onChangeText={setQuery}
          autoFocus
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        <View style={[ui.row, { gap: 8, marginTop: 10 }]}>
          <Action label="▥ Barcode" onPress={() => router.push({ pathname: '/barcode', params: { meal, date } })} />
          <Action label="📷 Label" onPress={() => router.push({ pathname: '/label', params: { meal, date } })} />
          <Action label="✎ Quick add" onPress={quickAdd} />
        </View>
      </View>

      <FlatList
        data={list}
        keyExtractor={(f, i) => `${f.id}-${i}`}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 16, paddingVertical: 6 }}>
            {showingRecents ? (
              <Text style={ui.muted}>{recents.length ? 'Recent foods' : 'Search by name, or scan a barcode or label.'}</Text>
            ) : loading ? (
              <ActivityIndicator />
            ) : error ? (
              <Text style={{ color: colors.danger }}>{error}</Text>
            ) : results.length === 0 ? (
              <Text style={ui.muted}>No matches. Try a barcode or label scan, or Quick add.</Text>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.item} onPress={() => pick(item)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={ui.muted} numberOfLines={1}>
                {[item.brand, item.servingLabel, item.source === 'usda' ? 'USDA' : null].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <Text style={styles.kcal}>{round(item.nutrients.calories)} kcal</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

function Action({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.action}>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: {
    flex: 1,
    backgroundColor: colors.primarySoft,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  actionText: { color: colors.primary, fontWeight: '700' },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  name: { fontSize: 15, fontWeight: '500', color: colors.text },
  kcal: { marginLeft: 12, color: colors.text, fontWeight: '600' },
});
