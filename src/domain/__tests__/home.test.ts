import { getQuestionsFor } from '../questions';
import { getDiyFromPln, getHomeState, getNewlyOverdue, sortByUrgency } from '../service';

import { garage, questions } from '@/data';

const TODAY = new Date(2026, 11, 13);

function carById(id: string) {
  const car = garage.cars.find((entry) => entry.id === id);
  if (!car) throw new Error(`No car: ${id}`);
  return car;
}
const octavia = carById('octavia');
const yaris = carById('yaris');
const queueIds = (km: number) =>
  getHomeState(octavia, km, TODAY).queue.map(({ item }) => item.id);

describe('getHomeState', () => {
  it('shows the priority on the card and not again in the queue', () => {
    const state = getHomeState(octavia, octavia.odometerKm, TODAY);
    expect(state.priority?.item.id).toBe('front-pads');
    expect(state.focus).toEqual(state.priority);
    expect(queueIds(octavia.odometerKm)).toEqual(['cabin-filter', 'oil', 'front-discs', 'timing-belt']);
  });

  it('moves the oil above the cabin filter once it is overdue too', () => {
    expect(queueIds(octavia.odometerKm + 6 * 500).slice(0, 2)).toEqual(['cabin-filter', 'oil']);
    expect(queueIds(octavia.odometerKm + 7 * 500).slice(0, 2)).toEqual(['oil', 'cabin-filter']);
  });

  it('has no priority for a healthy car and lists every item', () => {
    const state = getHomeState(yaris, yaris.odometerKm, TODAY);
    expect(state.priority).toBeNull();
    expect(state.focus.item.id).toBe('oil');
    expect(state.queue).toHaveLength(yaris.serviceItems.length);
  });
});

describe('getNewlyOverdue', () => {
  const step = (from: number, to: number) =>
    getNewlyOverdue(octavia.serviceItems, octavia.odometerKm + from, octavia.odometerKm + to, TODAY);

  it('fires only on the step that crosses the limit', () => {
    expect(step(0, 500)).toEqual([]);
    expect(step(500, 1000)).toEqual(['front-pads']);
    expect(step(1000, 1500)).toEqual([]);
  });

  it('stays silent when the mileage is taken back', () => {
    expect(step(1000, 500)).toEqual([]);
  });
});

it('takes the cheapest part as the do-it-yourself price', () => {
  const pads = octavia.serviceItems.find((item) => item.id === 'front-pads');
  expect(pads && getDiyFromPln(pads)).toBe(169);
});

it('asks about the most urgent item first and keeps the general question last', () => {
  const sorted = sortByUrgency(octavia.serviceItems, octavia.odometerKm, TODAY);
  expect(getQuestionsFor(questions, sorted).map((question) => question.serviceItemId)).toEqual([
    'front-pads',
    'cabin-filter',
    'oil',
    null,
  ]);
});
