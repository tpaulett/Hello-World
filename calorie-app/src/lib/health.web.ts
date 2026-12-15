/** Web build: browsers can't read Apple Health, so everything reports unavailable. */
export type Burned = { active: number; resting: number };
export type HealthProfile = { sex?: 'male' | 'female'; birthDate?: Date; weightKg?: number; heightCm?: number };

export const available = (): boolean => false;
export const connect = async (): Promise<boolean> => false;
export const caloriesBurned = async (_dateKey: string): Promise<Burned> => ({ active: 0, resting: 0 });
export const averageDailyBurn = async (_days = 14): Promise<number | null> => null;
export const profile = async (): Promise<HealthProfile> => ({});
