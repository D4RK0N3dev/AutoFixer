import { garage, tips } from '..';
import garageJson from '../garage.json';
import { parseGarage, parseTips } from '../parse';

import { getPriority, sortByUrgency } from '@/domain/service';
import type { Car } from '@/domain/types';

const TODAY = new Date(2026, 11, 13);

function carById(id: string): Car {
  const car = garage.cars.find((entry) => entry.id === id);
  if (!car) throw new Error(`No car: ${id}`);
  return car;
}

const statuses = (car: Car, km: number, today = TODAY) =>
  Object.fromEntries(sortByUrgency(car.serviceItems, km, today).map((e) => [e.item.id, e.status]));

describe('Octavia: the car with work to do', () => {
  const car = carById('octavia');

  it('starts with the designed statuses', () => {
    expect(statuses(car, car.odometerKm)).toEqual({
      'front-pads': 'soon',
      'cabin-filter': 'overdue',
      oil: 'soon',
      'timing-belt': 'ok',
      'front-discs': 'ok',
    });
  });

  it('has the cabin filter overdue by date, not by mileage', () => {
    const filter = sortByUrgency(car.serviceItems, car.odometerKm, TODAY).find(
      ({ item }) => item.id === 'cabin-filter',
    );
    expect(filter?.remainingKm).toBeGreaterThan(0);
    expect(filter?.remainingDays).toBeLessThan(0);
  });

  it('leads with the front pads, which go overdue on the second "+500 km"', () => {
    const priorityAfter = (taps: number) => {
      const priority = getPriority(car.serviceItems, car.odometerKm + taps * 500, TODAY);
      return [priority?.item.id, priority?.remainingKm, priority?.status];
    };
    expect(priorityAfter(0)).toEqual(['front-pads', 800, 'soon']);
    expect(priorityAfter(1)).toEqual(['front-pads', 300, 'soon']);
    expect(priorityAfter(2)).toEqual(['front-pads', -200, 'overdue']);
  });
});

describe('Yaris: everything is fine', () => {
  const car = carById('yaris');

  it('has no priority and the oil change comes next', () => {
    expect(getPriority(car.serviceItems, car.odometerKm, TODAY)).toBeNull();
    const [nearest] = sortByUrgency(car.serviceItems, car.odometerKm, TODAY);
    expect(nearest).toMatchObject({ item: { id: 'oil' }, remainingKm: 10_200, status: 'ok' });
  });

  it('stays fine when a reviewer opens the app months later', () => {
    expect(getPriority(car.serviceItems, car.odometerKm, new Date(2027, 4, 31))).toBeNull();
  });
});

describe('data files', () => {
  it.each(garage.cars.map((car) => [car.id, car] as const))('%s is consistent', (_id, car) => {
    expect(car.vin).toMatch(/^[A-HJ-NPR-Z0-9]{17}$/);
    expect(new Set(car.serviceItems.map(({ id }) => id)).size).toBe(car.serviceItems.length);
    for (const item of car.serviceItems) {
      expect(item.parts.length).toBeGreaterThanOrEqual(2);
      expect(item.parts.length).toBeLessThanOrEqual(3);
      for (const part of item.parts) expect(part.pricePln).toBeLessThan(item.workshopPln);
    }
  });

  it('has unique part ids', () => {
    const ids = garage.cars.flatMap((c) => c.serviceItems.flatMap((i) => i.parts.map((p) => p.id)));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has 12 unique tips and at least 2 in every pool, so a tip never has to repeat', () => {
    expect(tips).toHaveLength(12);
    expect(new Set(tips.map(({ id }) => id)).size).toBe(12);
    for (const pool of ['front-pads', 'oil', 'cabin-filter', null]) {
      expect(tips.filter((t) => t.serviceItemId === pool).length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('parsers', () => {
  it('name the exact path of a wrong value', () => {
    const broken = structuredClone(garageJson);
    broken.cars[0]!.serviceItems[0]!.diy.difficulty = 'trivial';
    expect(() => parseGarage(broken)).toThrow('cars[0].serviceItems[0].diy.difficulty');
  });

  it('reject impossible dates and unknown tip links', () => {
    const broken = structuredClone(garageJson);
    broken.cars[0]!.serviceItems[0]!.lastService.date = '2026-02-30';
    expect(() => parseGarage(broken)).toThrow('lastService.date');
    expect(() =>
      parseTips([{ id: 'x', serviceItemId: 'wipers', title: 'x', body: 'x' }]),
    ).toThrow('tips[0].serviceItemId');
  });
});
