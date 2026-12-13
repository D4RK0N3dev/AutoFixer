import { pickRandomTip } from '../tips';
import type { Tip } from '../types';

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
