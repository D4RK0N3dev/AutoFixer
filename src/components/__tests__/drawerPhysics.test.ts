import { shouldClose, withRubberBand } from '../drawerPhysics';

const HEIGHT = 600;

describe('shouldClose', () => {
  it.each([
    ['exactly 30% down, finger still', 180, 0, false],
    ['just past 30%', 181, 0, true],
    ['a fast flick from the top', 10, 801, true],
    ['exactly at the speed limit', 10, 800, false],
    ['a fast flick up', 10, -2000, false],
  ])('%s', (_name, offset, velocity, expected) => {
    expect(shouldClose(offset, velocity, HEIGHT)).toBe(expected);
  });
});

describe('withRubberBand', () => {
  it('follows the finger on the way down', () => {
    expect(withRubberBand(0, HEIGHT)).toBe(0);
    expect(withRubberBand(120, HEIGHT)).toBe(120);
  });

  it('resists more the further up it goes, without a hard wall', () => {
    const first = -withRubberBand(-100, HEIGHT);
    const second = -withRubberBand(-200, HEIGHT) - first;
    const third = -withRubberBand(-300, HEIGHT) - first - second;
    expect(first).toBeGreaterThan(0);
    expect(first).toBeLessThan(55);
    expect(second).toBeLessThan(first);
    expect(third).toBeLessThan(second);
    expect(third).toBeGreaterThan(0);
  });
});
