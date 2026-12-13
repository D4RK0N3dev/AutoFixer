import type { Car, Question, Tip } from './types';

/** A question gets tips on its own topic. Without one: general tips and those about this car. */
export function getTipPool(tips: readonly Tip[], question: Question | null, car: Car): Tip[] {
  if (question) return tips.filter((tip) => tip.serviceItemId === question.serviceItemId);
  return tips.filter(
    (tip) =>
      tip.serviceItemId === null || car.serviceItems.some((item) => item.id === tip.serviceItemId),
  );
}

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
