import type { IsoDate } from './types';

const MS_PER_DAY = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Calendar days are counted as whole UTC day numbers, so neither time zones
 * nor daylight saving can move a due date by one day.
 */
function toDayNumber(year: number, monthIndex: number, day: number): number {
  return Date.UTC(year, monthIndex, day) / MS_PER_DAY;
}

/** Null when the text is not a real calendar date (for example 2026-02-30). */
export function parseIsoDate(iso: IsoDate): { year: number; monthIndex: number; day: number } | null {
  const match = ISO_DATE.exec(iso);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  const isReal = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return isReal ? { year, monthIndex: month - 1, day } : null;
}

export function isoToDayNumber(iso: IsoDate): number {
  return addMonthsToDayNumber(iso, 0);
}

/** Adds months and clamps to the last day: 31 Jan + 1 month = 28 Feb. */
export function addMonthsToDayNumber(iso: IsoDate, months: number): number {
  const date = parseIsoDate(iso);
  if (!date) throw new Error(`Invalid date: ${iso}`);
  const monthIndex = date.monthIndex + months;
  const lastDay = new Date(Date.UTC(date.year, monthIndex + 1, 0)).getUTCDate();
  return toDayNumber(date.year, monthIndex, Math.min(date.day, lastDay));
}

/** The calendar day the user sees on their phone. */
export function dateToDayNumber(date: Date): number {
  return toDayNumber(date.getFullYear(), date.getMonth(), date.getDate());
}
