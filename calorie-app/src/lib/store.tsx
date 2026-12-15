import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Profile } from './tdee';
import type { Draft, Food, Goals, LogEntry } from './types';

const KEY = 'calorie-tracker/v1';
const MAX_RECENTS = 40;

const DEFAULT_GOALS: Goals = { calories: 2000, protein: 150, carbs: 200, fat: 65 };

type Persisted = {
  entries: LogEntry[];
  goals: Goals;
  recents: Food[];
  /** Add active calories from Apple Health to the daily budget. */
  healthSync: boolean;
  /** Last TDEE calculator inputs. */
  profile?: Profile;
  /** Manually entered exercise calories by date (used when Apple Health is off). */
  exercise: Record<string, number>;
};

type Store = Persisted & {
  ready: boolean;
  addEntry: (e: LogEntry) => void;
  removeEntry: (id: string) => void;
  setGoals: (g: Goals) => void;
  setHealthSync: (on: boolean) => void;
  setProfile: (p: Profile) => void;
  setExercise: (date: string, kcal: number) => void;
  /** JSON snapshot of everything, for backups. */
  exportData: () => string;
  /** Replaces all data with a backup. Throws on invalid input. */
  importData: (json: string) => void;
  /** The food currently being reviewed on the confirm screen. */
  draft: Draft | null;
  setDraft: (d: Draft | null) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Persisted>({ entries: [], goals: DEFAULT_GOALS, recents: [], healthSync: false, exercise: {} });
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          setData(hydrate(JSON.parse(raw)));
        }
      })
      .catch((e) => console.warn('Failed to load diary', e))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch((e) => console.warn('Save failed', e));
  }, [data, ready]);

  const addEntry = useCallback((e: LogEntry) => {
    setData((d) => ({
      ...d,
      entries: [...d.entries, e],
      recents: [e.food, ...d.recents.filter((f) => f.id !== e.food.id)].slice(0, MAX_RECENTS),
    }));
  }, []);

  const removeEntry = useCallback((id: string) => {
    setData((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) }));
  }, []);

  const setGoals = useCallback((goals: Goals) => setData((d) => ({ ...d, goals })), []);
  const setHealthSync = useCallback((healthSync: boolean) => setData((d) => ({ ...d, healthSync })), []);
  const setProfile = useCallback((profile: Profile) => setData((d) => ({ ...d, profile })), []);
  const setExercise = useCallback(
    (date: string, kcal: number) => setData((d) => ({ ...d, exercise: { ...d.exercise, [date]: kcal } })),
    [],
  );
  const exportData = useCallback(() => JSON.stringify({ app: 'calorie-tracker', version: 1, ...data }), [data]);
  const importData = useCallback((json: string) => {
    const parsed = JSON.parse(json);
    if (!parsed || !Array.isArray(parsed.entries)) throw new Error('This file is not a Calorie Tracker backup.');
    setData(hydrate(parsed));
  }, []);

  const value = useMemo(
    () => ({
      ...data,
      ready,
      addEntry,
      removeEntry,
      setGoals,
      setHealthSync,
      setProfile,
      setExercise,
      exportData,
      importData,
      draft,
      setDraft,
    }),
    [data, ready, addEntry, removeEntry, setGoals, setHealthSync, setProfile, setExercise, exportData, importData, draft],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function hydrate(saved: Partial<Persisted>): Persisted {
  return {
    entries: saved.entries ?? [],
    goals: { ...DEFAULT_GOALS, ...saved.goals },
    recents: saved.recents ?? [],
    healthSync: saved.healthSync ?? false,
    profile: saved.profile,
    exercise: saved.exercise ?? {},
  };
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
