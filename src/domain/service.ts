import { addMonthsToDayNumber, dateToDayNumber, isoToDayNumber } from './dates';
import type {
  Car,
  EvaluatedItem,
  HomeState,
  ItemStatus,
  ServiceItem,
  ServiceItemId,
  ServiceStatus,
} from './types';

/** "Soon" starts at this much distance or time left, inclusive. */
export const SOON_KM = 3000;
export const SOON_DAYS = 30;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * An item is overdue once either limit is passed. At exactly 0 km or 0 days left
 * it is due now, which still counts as "soon".
 */
export function getItemStatus(item: ServiceItem, currentKm: number, today: Date): ItemStatus {
  const { interval, lastService } = item;

  // A reading below the last service (typo, replaced cluster) counts as no distance driven.
  const usedKm = Math.max(0, currentKm - lastService.km);
  const remainingKm = interval.km - usedKm;
  const kmWear = usedKm / interval.km;

  let remainingDays: number | null = null;
  let timeWear = 0;
  if (interval.months !== undefined) {
    const servicedDay = isoToDayNumber(lastService.date);
    const dueDay = addMonthsToDayNumber(lastService.date, interval.months);
    const currentDay = Math.max(servicedDay, dateToDayNumber(today));
    remainingDays = dueDay - currentDay;
    timeWear = (currentDay - servicedDay) / (dueDay - servicedDay);
  }

  const kmStatus = toStatus(remainingKm, SOON_KM);
  const daysStatus = remainingDays === null ? 'ok' : toStatus(remainingDays, SOON_DAYS);
  const limitedBy = SEVERITY[daysStatus] > SEVERITY[kmStatus] ? 'days' : 'km';

  return {
    remainingKm,
    remainingDays,
    wear: clamp01(limitedBy === 'days' ? timeWear : kmWear),
    status: limitedBy === 'days' ? daysStatus : kmStatus,
    limitedBy,
  };
}

const SEVERITY: Record<ServiceStatus, number> = { ok: 0, soon: 1, overdue: 2 };

function toStatus(remaining: number, soonLimit: number): ServiceStatus {
  if (remaining < 0) return 'overdue';
  return remaining <= soonLimit ? 'soon' : 'ok';
}

/**
 * What to do first. A critical item that is due soon outranks a non-critical one
 * that is already overdue: worn brakes matter more than an old cabin filter.
 */
function urgencyTier({ item, status }: EvaluatedItem): number {
  if (status === 'ok') return 4;
  if (item.critical) return status === 'overdue' ? 0 : 1;
  return status === 'overdue' ? 2 : 3;
}

/** Most urgent first. Within a tier: less distance left, then less time left. */
export function sortByUrgency(
  items: readonly ServiceItem[],
  currentKm: number,
  today: Date,
): EvaluatedItem[] {
  return items
    .map((item) => ({ item, ...getItemStatus(item, currentKm, today) }))
    .sort(
      (a, b) =>
        urgencyTier(a) - urgencyTier(b) ||
        a.remainingKm - b.remainingKm ||
        (a.remainingDays ?? Number.MAX_SAFE_INTEGER) - (b.remainingDays ?? Number.MAX_SAFE_INTEGER),
    );
}

/**
 * The one item the home screen leads with, or null when nothing needs attention.
 * For the calm state, the nearest upcoming item is `sortByUrgency(...)[0]`.
 */
export function getPriority(
  items: readonly ServiceItem[],
  currentKm: number,
  today: Date,
): EvaluatedItem | null {
  const first = sortByUrgency(items, currentKm, today)[0];
  return first && first.status !== 'ok' ? first : null;
}

export function getHomeState(car: Car, currentKm: number, today: Date): HomeState {
  const sorted = sortByUrgency(car.serviceItems, currentKm, today);
  const [focus, ...rest] = sorted;
  if (!focus) throw new Error(`Car without service items: ${car.id}`);
  const priority = getPriority(car.serviceItems, currentKm, today);
  return { priority, focus, queue: priority ? rest : sorted };
}

/** Items that cross into "overdue" when the mileage changes. Drives the warning haptic. */
export function getNewlyOverdue(
  items: readonly ServiceItem[],
  fromKm: number,
  toKm: number,
  today: Date,
): ServiceItemId[] {
  const isOverdue = (item: ServiceItem, km: number) =>
    getItemStatus(item, km, today).status === 'overdue';
  return items
    .filter((item) => !isOverdue(item, fromKm) && isOverdue(item, toKm))
    .map((item) => item.id);
}

/** What the job costs in parts when you do it yourself. */
export function getDiyFromPln(item: ServiceItem): number | null {
  return item.parts.length > 0 ? Math.min(...item.parts.map((part) => part.pricePln)) : null;
}
