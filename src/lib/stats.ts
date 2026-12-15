import type { DayActivity } from '@/store/userStore';
import { dayKey } from './date';

/** Giorni consecutivi (fino a oggi o a ieri) con almeno un'attività. */
export function currentStreak(activity: Record<string, DayActivity>, today = new Date()): number {
  const has = (d: Date) => {
    const a = activity[dayKey(d)];
    return !!a && Object.values(a).some((n) => (n ?? 0) > 0);
  };
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!has(d)) d.setDate(d.getDate() - 1); // la giornata di oggi può ancora iniziare
  let n = 0;
  while (has(d)) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function activeDays(activity: Record<string, DayActivity>): number {
  return Object.values(activity).filter((a) => Object.values(a).some((n) => (n ?? 0) > 0)).length;
}
