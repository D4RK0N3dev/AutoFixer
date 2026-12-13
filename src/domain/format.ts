import { addMonthsToDayNumber } from './dates';
import type { Difficulty, EvaluatedItem, ItemStatus, ServiceItem } from './types';

/** Keeps a number and its unit on one line. */
export const NBSP = ' ';

/**
 * Own grouping instead of `Intl`, which may pick different separators on iOS and
 * Android. Polish rule: four-digit numbers stay together (9700, but 10 200).
 */
export function formatNumber(value: number): string {
  const digits = String(Math.abs(Math.round(value)));
  const grouped = digits.length > 4 ? digits.replace(/\B(?=(\d{3})+$)/g, NBSP) : digits;
  return value < 0 ? `-${grouped}` : grouped;
}

export const formatKm = (km: number) => `${formatNumber(km)}${NBSP}km`;
export const formatPln = (pln: number) => `${formatNumber(pln)}${NBSP}zł`;

export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}${NBSP}min`;
  return rest === 0 ? `${hours}${NBSP}godz.` : `${hours}${NBSP}godz. ${rest}${NBSP}min`;
}

export interface RemainingText {
  /** Never negative: the caption says which way it counts. */
  value: number;
  unit: string;
  caption: string;
}

/** The distance or time left, split so the number can be shown large and animated. */
export function describeRemaining(state: ItemStatus): RemainingText {
  const remaining = state.limitedBy === 'days' ? (state.remainingDays ?? 0) : state.remainingKm;
  const value = Math.abs(remaining);
  const unit = state.limitedBy === 'km' ? 'km' : value === 1 ? 'dzień' : 'dni';
  if (remaining < 0) return { value, unit, caption: 'po terminie' };
  return { value, unit, caption: 'do wymiany' };
}

/** One line for list rows, e.g. "Zostało 3000 km" or "68 dni po terminie". */
export function formatRemaining(state: ItemStatus): string {
  const { value, unit } = describeRemaining(state);
  const amount = `${formatNumber(value)}${NBSP}${unit}`;
  if (state.status === 'overdue') return `${amount} po terminie`;
  return value === 0 ? 'Wymień teraz' : `Zostało ${amount}`;
}

const MONTHS = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];

/** When it is due by the limit being shown: "przy 188 200 km" or "6 paź 2026". */
export function formatDue({ item, limitedBy }: EvaluatedItem): string {
  if (limitedBy === 'km') return `przy ${formatKm(item.lastService.km + item.interval.km)}`;
  const dueDay = addMonthsToDayNumber(item.lastService.date, item.interval.months ?? 0);
  const date = new Date(dueDay * 86_400_000);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'łatwe',
  medium: 'średnio trudne',
  hard: 'trudne',
};

export function formatDiy({ diy }: ServiceItem): string {
  return `${formatMinutes(diy.minutes)}, ${DIFFICULTY_LABELS[diy.difficulty]}`;
}
