/**
 * Apple Health (HealthKit). iPhone only, and needs a development or
 * production build: Expo Go and Android get `available() === false`.
 *
 * HealthKit never tells an app whether *read* access was denied; denied data
 * simply comes back empty, so 0 can mean "no data" or "no permission".
 */
import { Platform } from 'react-native';

type HK = typeof import('@kingstinct/react-native-healthkit');

let hk: HK | null | undefined;
function lib(): HK | null {
  if (hk !== undefined) return hk;
  try {
    // Loaded lazily so the app still starts where the native module is missing.
    hk = Platform.OS === 'ios' ? (require('@kingstinct/react-native-healthkit') as HK) : null;
  } catch {
    hk = null;
  }
  return hk;
}

const READ = [
  'HKQuantityTypeIdentifierActiveEnergyBurned',
  'HKQuantityTypeIdentifierBasalEnergyBurned',
  'HKQuantityTypeIdentifierBodyMass',
  'HKQuantityTypeIdentifierHeight',
  'HKCharacteristicTypeIdentifierBiologicalSex',
  'HKCharacteristicTypeIdentifierDateOfBirth',
] as const;

export function available(): boolean {
  try {
    return !!lib()?.isHealthDataAvailable();
  } catch {
    return false;
  }
}

/** Shows Apple's permission sheet (only the first time; later calls are no-ops). */
export async function connect(): Promise<boolean> {
  const h = lib();
  if (!h || !available()) return false;
  return h.requestAuthorization({ toRead: READ });
}

function dayRange(dateKey: string): { startDate: Date; endDate: Date } {
  const [y, m, d] = dateKey.split('-').map(Number);
  return { startDate: new Date(y, m - 1, d), endDate: new Date(y, m - 1, d + 1) };
}

async function sumKcal(
  id: 'HKQuantityTypeIdentifierActiveEnergyBurned' | 'HKQuantityTypeIdentifierBasalEnergyBurned',
  startDate: Date,
  endDate: Date,
): Promise<number> {
  const h = lib();
  if (!h) return 0;
  const res = await h.queryStatisticsForQuantity(id, ['cumulativeSum'], {
    unit: 'kcal',
    filter: { date: { startDate, endDate } },
  });
  return res.sumQuantity?.quantity ?? 0;
}

export type Burned = { active: number; resting: number };

/** Calories burned on a given local day (YYYY-MM-DD). */
export async function caloriesBurned(dateKey: string): Promise<Burned> {
  const { startDate, endDate } = dayRange(dateKey);
  const [active, resting] = await Promise.all([
    sumKcal('HKQuantityTypeIdentifierActiveEnergyBurned', startDate, endDate),
    sumKcal('HKQuantityTypeIdentifierBasalEnergyBurned', startDate, endDate),
  ]);
  return { active, resting };
}

/** Average daily total burn (active + resting) over the last `days` full days. */
export async function averageDailyBurn(days = 14): Promise<number | null> {
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - days);
  const [active, resting] = await Promise.all([
    sumKcal('HKQuantityTypeIdentifierActiveEnergyBurned', start, end),
    sumKcal('HKQuantityTypeIdentifierBasalEnergyBurned', start, end),
  ]);
  // Without resting energy (no Apple Watch) the total would badly undercount.
  if (resting === 0) return null;
  return (active + resting) / days;
}

export type HealthProfile = {
  sex?: 'male' | 'female';
  birthDate?: Date;
  weightKg?: number;
  heightCm?: number;
};

export async function profile(): Promise<HealthProfile> {
  const h = lib();
  if (!h) return {};
  const out: HealthProfile = {};
  try {
    const sex = h.getBiologicalSex();
    if (sex === h.BiologicalSex.male) out.sex = 'male';
    else if (sex === h.BiologicalSex.female) out.sex = 'female';
  } catch {}
  try {
    out.birthDate = h.getDateOfBirth();
  } catch {}
  const [w, ht] = await Promise.all([
    h.getMostRecentQuantitySample('HKQuantityTypeIdentifierBodyMass', 'kg').catch(() => undefined),
    h.getMostRecentQuantitySample('HKQuantityTypeIdentifierHeight', 'cm').catch(() => undefined),
  ]);
  if (w) out.weightKg = w.quantity;
  if (ht) out.heightCm = ht.quantity;
  return out;
}
