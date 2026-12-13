import {
  describeRemaining,
  formatDue,
  formatKm,
  formatMinutes,
  formatNumber,
  formatPln,
  formatRemaining,
} from '../format';
import { getItemStatus } from '../service';
import type { ServiceItem } from '../types';

const TODAY = new Date(2026, 11, 13);
const plain = (text: string) => text.replaceAll(' ', ' ');

const item: ServiceItem = {
  id: 'cabin-filter',
  name: 'Filtr kabinowy',
  critical: false,
  interval: { km: 30_000, months: 12 },
  lastService: { km: 163_200, date: '2025-10-06' },
  diy: { difficulty: 'easy', minutes: 15 },
  workshopPln: 110,
  parts: [],
};
const byKm: ServiceItem = { ...item, interval: { km: 30_000 } };

describe('numbers', () => {
  it.each([
    [0, '0'],
    [800, '800'],
    [9_700, '9700'],
    [10_200, '10 200'],
    [187_400, '187 400'],
    [1_000_000, '1 000 000'],
    [-200, '-200'],
  ])('%d -> %s', (value, expected) => expect(plain(formatNumber(value))).toBe(expected));

  it('never breaks a line between the number and its unit', () => {
    expect(formatKm(187_400)).not.toContain(' ');
    expect(formatPln(2_000)).not.toContain(' ');
  });

  it.each([
    [15, '15 min'],
    [60, '1 godz.'],
    [90, '1 godz. 30 min'],
    [300, '5 godz.'],
  ])('%d minutes -> %s', (value, expected) => expect(plain(formatMinutes(value))).toBe(expected));
});

describe('remaining distance and time', () => {
  const kmState = (km: number) => getItemStatus(byKm, km, TODAY);

  it('counts down, stops at "now" and then counts up past the limit', () => {
    expect(plain(formatRemaining(kmState(183_000)))).toBe('Zostało 10 200 km');
    expect(formatRemaining(kmState(193_200))).toBe('Wymień teraz');
    expect(plain(formatRemaining(kmState(193_400)))).toBe('200 km po terminie');
    expect(describeRemaining(kmState(193_400))).toEqual({
      value: 200,
      unit: 'km',
      caption: 'po terminie',
    });
  });

  it('speaks in days when time is the reason', () => {
    const state = getItemStatus(item, 187_400, TODAY);
    expect(state.limitedBy).toBe('days');
    expect(plain(formatRemaining(state))).toBe('68 dni po terminie');
    expect(formatDue({ item, ...state })).toBe('6 paź 2026');
  });

  it('uses the singular for one day', () => {
    const oneDayLate = getItemStatus(item, 187_400, new Date(2026, 9, 7));
    expect(plain(formatRemaining(oneDayLate))).toBe('1 dzień po terminie');
  });

  it('names the mileage it is due at', () => {
    expect(plain(formatDue({ item: byKm, ...kmState(183_000) }))).toBe('przy 193 200 km');
  });
});
