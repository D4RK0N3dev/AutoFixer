import { getCostSeries } from '../costs';

const history = [
  { monthsAgo: 11, amountPln: 100 },
  { monthsAgo: 7, amountPln: 420 },
  { monthsAgo: 0, amountPln: 50 },
];

describe('getCostSeries', () => {
  const series = getCostSeries(history, new Date(2026, 11, 13));

  it('covers 12 months and ends with the current one', () => {
    expect(series).toHaveLength(12);
    expect(series[0]).toEqual({ month: 'sty', amountPln: 100, totalPln: 100 });
    expect(series[11]).toEqual({ month: 'gru', amountPln: 50, totalPln: 570 });
  });

  it('keeps the total flat in months without a visit', () => {
    expect(series.map((point) => point.totalPln).slice(0, 6)).toEqual([100, 100, 100, 100, 520, 520]);
  });

  it('wraps around the year', () => {
    const inMarch = getCostSeries(history, new Date(2027, 2, 31));
    expect(inMarch.map((point) => point.month)).toEqual([
      'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru', 'sty', 'lut', 'mar',
    ]);
  });
});
