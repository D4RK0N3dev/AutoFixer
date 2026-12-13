import { getTipPool, pickRandomTip } from '../tips';
import type { Question, Tip } from '../types';

import { garage, questions, tips } from '@/data';

const tip = (id: string): Tip => ({ id, serviceItemId: null, title: id, body: id });
const POOL = [tip('a'), tip('b'), tip('c')];

describe('pickRandomTip', () => {
  it('never repeats the previous tip, whatever the random value', () => {
    for (const last of POOL) {
      for (const random of [0, 0.25, 0.5, 0.75, 0.999999]) {
        const picked = pickRandomTip(POOL, last.id, () => random);
        expect(picked).not.toBeNull();
        expect(picked?.id).not.toBe(last.id);
      }
    }
  });

  it('can reach every tip on the first opening', () => {
    const picked = [0, 0.4, 0.9].map((random) => pickRandomTip(POOL, null, () => random)?.id);
    expect(picked).toEqual(['a', 'b', 'c']);
  });

  it('repeats the only tip in the pool instead of showing nothing', () => {
    expect(pickRandomTip([tip('only')], 'only')?.id).toBe('only');
  });

  it('returns null for an empty pool', () => {
    expect(pickRandomTip([], null)).toBeNull();
  });

  it('ignores a previous tip from another pool', () => {
    expect(pickRandomTip(POOL, 'from-another-pool', () => 0)?.id).toBe('a');
  });
});

describe('getTipPool', () => {
  const car = garage.cars.find((entry) => entry.id === 'octavia')!;
  const onTopic = (question: Question | null) =>
    new Set(getTipPool(tips, question, car).map((entry) => entry.serviceItemId));

  it('keeps every question on its topic', () => {
    for (const question of questions) {
      expect(onTopic(question)).toEqual(new Set([question.serviceItemId]));
    }
  });

  it('mixes topics without a question, but skips parts the car does not have', () => {
    expect(onTopic(null)).toEqual(new Set(['front-pads', 'oil', 'cabin-filter', null]));
    const withoutOil = { ...car, serviceItems: car.serviceItems.filter(({ id }) => id !== 'oil') };
    expect(getTipPool(tips, null, withoutOil).some((t) => t.serviceItemId === 'oil')).toBe(false);
  });
});
