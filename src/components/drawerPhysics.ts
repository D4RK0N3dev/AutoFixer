/** Decisions behind the drawer gesture. Worklets, so they run on the UI thread, but plain math. */

/** Closes when dragged below this share of its height... */
export const CLOSE_DISTANCE = 0.3;
/** ...or flicked down faster than this, in points per second. */
export const CLOSE_VELOCITY = 800;

/** How much of the finger's movement gets through at the very start of the stretch. */
const RUBBER_STIFFNESS = 0.55;

export function isPastCloseDistance(offset: number, height: number): boolean {
  'worklet';
  return offset > height * CLOSE_DISTANCE;
}

export function shouldClose(offset: number, velocityY: number, height: number): boolean {
  'worklet';
  return isPastCloseDistance(offset, height) || velocityY > CLOSE_VELOCITY;
}

/**
 * Follows the finger below the open position and resists above it: the further up,
 * the less it moves, with no hard wall. Same curve as the iOS scroll view.
 */
export function withRubberBand(offset: number, height: number): number {
  'worklet';
  if (offset >= 0) return offset;
  const pull = (-offset * RUBBER_STIFFNESS) / height;
  return -height * (1 - 1 / (pull + 1));
}
