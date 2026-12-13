import type { MonthlyCost } from './types';

export const HISTORY_MONTHS = 12;

const MONTHS = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];

export interface CostPoint {
  /** Short month name, e.g. "gru". */
  month: string;
  amountPln: number;
  /** Everything spent from the start of the period up to and including this month. */
  totalPln: number;
}

/** The last 12 months, oldest first, with a running total. Months without a visit count as zero. */
export function getCostSeries(history: readonly MonthlyCost[], today: Date): CostPoint[] {
  let totalPln = 0;
  return Array.from({ length: HISTORY_MONTHS }, (_, index) => {
    const monthsAgo = HISTORY_MONTHS - 1 - index;
    const amountPln = history
      .filter((entry) => entry.monthsAgo === monthsAgo)
      .reduce((sum, entry) => sum + entry.amountPln, 0);
    totalPln += amountPln;
    const monthIndex = (today.getMonth() - monthsAgo + HISTORY_MONTHS) % HISTORY_MONTHS;
    return { month: MONTHS[monthIndex] ?? '', amountPln, totalPln };
  });
}
