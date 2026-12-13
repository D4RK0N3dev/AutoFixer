import { getItemStatus, getPriority, SOON_DAYS, SOON_KM, sortByUrgency } from '../service';
import type { ServiceItem } from '../types';

const TODAY = new Date(2026, 11, 13); // 13 Dec 2026, local time

function makeItem(overrides: Partial<ServiceItem> = {}): ServiceItem {
  return {
    id: 'oil',
    name: 'Test item',
    critical: false,
    interval: { km: 10_000 },
    lastService: { km: 100_000, date: '2026-06-13' },
    diy: { difficulty: 'easy', minutes: 10 },
    workshopPln: 100,
    parts: [],
    ...overrides,
  };
}

describe('getItemStatus: mileage', () => {
  it.each([
    ['one km before the "soon" threshold', 110_000 - SOON_KM - 1, SOON_KM + 1, 'ok'],
    ['exactly at the "soon" threshold', 110_000 - SOON_KM, SOON_KM, 'soon'],
    ['one km before the interval ends', 109_999, 1, 'soon'],
    ['exactly at the interval: due now, not overdue', 110_000, 0, 'soon'],
    ['one km past the interval', 110_001, -1, 'overdue'],
  ])('%s', (_name, currentKm, remainingKm, status) => {
    expect(getItemStatus(makeItem(), currentKm, TODAY)).toMatchObject({ remainingKm, status });
  });

  it('reports wear from 0 to 1 and never above 1', () => {
    expect(getItemStatus(makeItem(), 100_000, TODAY).wear).toBe(0);
    expect(getItemStatus(makeItem(), 105_000, TODAY).wear).toBe(0.5);
    expect(getItemStatus(makeItem(), 110_000, TODAY).wear).toBe(1);
    expect(getItemStatus(makeItem(), 150_000, TODAY).wear).toBe(1);
  });

  it('treats a reading below the last service as no distance driven', () => {
    expect(getItemStatus(makeItem(), 90_000, TODAY)).toEqual({
      remainingKm: 10_000,
      remainingDays: null,
      wear: 0,
      status: 'ok',
      limitedBy: 'km',
    });
  });
});

describe('getItemStatus: time', () => {
  const yearly = (date: string) =>
    makeItem({ interval: { km: 10_000, months: 12 }, lastService: { km: 100_000, date } });

  it('is overdue by months even with plenty of km left', () => {
    const result = getItemStatus(yearly('2025-10-13'), 101_000, TODAY);
    expect(result).toMatchObject({ remainingKm: 9_000, status: 'overdue', wear: 1 });
    expect(result.remainingDays).toBe(-61);
  });

  it.each([
    ['31 days left', '2026-01-13', SOON_DAYS + 1, 'ok'],
    ['30 days left', '2026-01-12', SOON_DAYS, 'soon'],
    ['due today', '2025-12-13', 0, 'soon'],
    ['one day late', '2025-12-12', -1, 'overdue'],
  ])('%s', (_name, date, remainingDays, status) => {
    expect(getItemStatus(yearly(date), 100_000, TODAY)).toMatchObject({ remainingDays, status });
  });

  it('gives the same result at any hour of the day', () => {
    const lateEvening = new Date(2026, 11, 13, 23, 59);
    expect(getItemStatus(yearly('2025-12-13'), 100_000, lateEvening).remainingDays).toBe(0);
  });

  it('clamps to the last day of a shorter month', () => {
    const item = makeItem({
      interval: { km: 10_000, months: 1 },
      lastService: { km: 100_000, date: '2026-01-31' },
    });
    expect(getItemStatus(item, 100_000, new Date(2026, 1, 28)).remainingDays).toBe(0);
  });

  it('reports wear for the same limit as the remaining distance or time', () => {
    // Half of the year gone, but both limits are fine: the text speaks about km, so does the bar.
    const halfYear = getItemStatus(yearly('2026-06-13'), 102_000, TODAY);
    expect(halfYear).toMatchObject({ limitedBy: 'km', remainingKm: 8_000, wear: 0.2 });

    // Two weeks left by date: both switch to time.
    const almostYear = getItemStatus(yearly('2025-12-27'), 102_000, TODAY);
    expect(almostYear).toMatchObject({ limitedBy: 'days', remainingDays: 14, status: 'soon' });
    expect(almostYear.wear).toBeCloseTo(351 / 365);
  });

  it('treats a service date in the future as serviced today', () => {
    expect(getItemStatus(yearly('2027-02-01'), 100_000, TODAY)).toMatchObject({ wear: 0, status: 'ok' });
  });
});

describe('sortByUrgency and getPriority', () => {
  const at = (id: ServiceItem['id'], critical: boolean, remainingKm: number) =>
    makeItem({ id, critical, lastService: { km: 90_000 + remainingKm, date: '2026-06-13' } });
  const NOW_KM = 100_000;

  it('puts critical items first, then overdue before soon, then everything that is fine', () => {
    const items = [
      at('timing-belt', true, 9_000), // ok
      at('oil', false, 2_000), // soon
      at('cabin-filter', false, -500), // overdue
      at('front-pads', true, 800), // critical, soon
      at('front-discs', true, -10), // critical, overdue
    ];
    expect(sortByUrgency(items, NOW_KM, TODAY).map(({ item }) => item.id)).toEqual([
      'front-discs',
      'front-pads',
      'cabin-filter',
      'oil',
      'timing-belt',
    ]);
  });

  it('puts less remaining distance first within the same tier and keeps the input intact', () => {
    const items = [at('oil', false, 9_000), at('cabin-filter', false, 5_000)];
    const sorted = sortByUrgency(items, NOW_KM, TODAY);
    expect(sorted.map(({ item }) => item.id)).toEqual(['cabin-filter', 'oil']);
    expect(items.map(({ id }) => id)).toEqual(['oil', 'cabin-filter']);
  });

  it('returns the most urgent item as the priority', () => {
    const items = [at('oil', false, 2_000), at('front-pads', true, 800)];
    expect(getPriority(items, NOW_KM, TODAY)?.item.id).toBe('front-pads');
  });

  it('has no priority when everything is fine or there are no items', () => {
    expect(getPriority([at('oil', false, 9_000)], NOW_KM, TODAY)).toBeNull();
    expect(getPriority([], NOW_KM, TODAY)).toBeNull();
  });
});
