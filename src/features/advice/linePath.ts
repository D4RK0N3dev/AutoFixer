export interface LinePath {
  d: string;
  /** Needed to draw the line with strokeDashoffset. */
  length: number;
  end: { x: number; y: number };
}

/** Straight segments between the values, from the bottom left, scaled to the given box. */
export function buildLinePath(values: readonly number[], width: number, height: number): LinePath {
  const max = Math.max(...values, 1);
  const stepX = width / Math.max(values.length - 1, 1);
  const points = values.map((value, index) => ({
    x: index * stepX,
    y: height - (value / max) * height,
  }));
  const length = points.slice(1).reduce((sum, point, index) => {
    const previous = points[index] ?? point;
    return sum + Math.hypot(point.x - previous.x, point.y - previous.y);
  }, 0);
  return {
    d: points.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' '),
    length,
    end: points.at(-1) ?? { x: 0, y: height },
  };
}
