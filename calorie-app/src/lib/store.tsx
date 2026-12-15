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
};

type Store = Persisted & {
  ready: boolean;
  addEntry: (e: LogEntry) => void;
  removeEntry: (id: string) => void;
  setGoals: (g: Goals) => void;
  setHealthSync: (on: boolean) => void;
  setProfile: (p: Profile) => void;
  /** The food currently being reviewed on the confirm screen. */
  draft: Draft | null;
  setDraft: (d: Draft | null) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Persisted>({ entries: [], goals: DEFAULT_GOALS, recents: [], healthSync: false });
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const saved = JSON.parse(raw) as Partial<Persisted>;
          setData({
            entries: saved.entries ?? [],
            goals: { ...DEFAULT_GOALS, ...saved.goals },
            recents: saved.recents ?? [],
            healthSync: saved.healthSync ?? false,
            profile: saved.profile,
          });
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

  const value = useMemo(
    () => ({ ...data, ready, addEntry, removeEntry, setGoals, setHealthSync, setProfile, draft, setDraft }),
    [data, ready, addEntry, removeEntry, setGoals, setHealthSync, setProfile, draft],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
