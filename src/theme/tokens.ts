/** Design tokens. The only place in the app with raw colors and spring configs. */

export const colors = {
  navy: '#1B2431',
  accent: '#EA580C',
} as const;

export const radius = {
  card: 8,
} as const;

/**
 * Reanimated 4 springs are critically damped by default (no bounce),
 * so every spring here sets its own physics.
 */
export const springs = {
  // energyThreshold: the default (6e-9) keeps a settled spring "running" for over a second.
  pulse: { mass: 1, stiffness: 120, damping: 9, energyThreshold: 1e-3 },
} as const;
