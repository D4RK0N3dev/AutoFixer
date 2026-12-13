import type { Tip } from './types';

/**
 * Random tip that differs from the previous one. With a single tip in the pool
 * it has to repeat; with an empty pool there is nothing to show.
 * `random` is injectable so tests are deterministic.
 */
export function pickRandomTip(
  tips: readonly Tip[],
  lastId: string | null,
  random: () => number = Math.random,
): Tip | null {
  const fresh = tips.filter((tip) => tip.id !== lastId);
  const pool = fresh.length > 0 ? fresh : tips;
  return pool[Math.floor(random() * pool.length)] ?? null;
}
