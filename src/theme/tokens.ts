/** Design tokens. The only place in the app with raw colors, sizes and spring configs. */
import type { TextStyle } from 'react-native';

export const colors = {
  navy: '#1B2431',
  navyRaised: '#2A3547',
  navyBorder: '#3A4659',

  /** Brand and CTA only, never a status. On white: large text, icons and fills. */
  accent: '#EA580C',
  accentPressed: '#C94A08',
  /** Same hue, dark enough (over 4.5:1 on white) for small text. */
  accentText: '#C2410C',
  accentSoft: '#FFF3EA',

  background: '#F1F4F9',
  surface: '#FFFFFF',
  border: '#E2E7EF',
  track: '#E6EAF1',

  ink: '#1B2431',
  inkMuted: '#5B6675',
  onNavy: '#FFFFFF',
  onNavyMuted: '#B4BDCB',
  onAccent: '#FFFFFF',

  /** Behind the drawer. Its opacity follows the panel. */
  backdrop: '#000000',
  handle: '#C9D0DB',
} as const;

/** `text` is readable on `soft` and on white, `fill` is for bars and edges. */
export const statusColors = {
  ok: { text: '#15693A', soft: '#E6F4EB', fill: '#2F9E5C' },
  soon: { text: '#7A5200', soft: '#FFF3CF', fill: '#E3A50B' },
  overdue: { text: '#B42318', soft: '#FDEBE9', fill: '#D92D20' },
} as const;

/** 4-point grid. */
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { button: 6, card: 8, tile: 12, sheet: 16, pill: 999 } as const;

/** Smallest comfortable touch target on both platforms. */
export const touchTarget = 48;

export const shadows = {
  /** `boxShadow` renders the same on iOS and Android, unlike `elevation`. */
  card: '0 1px 2px rgba(27, 36, 49, 0.05), 0 6px 16px rgba(27, 36, 49, 0.06)',
} as const;

/** One family per weight: Android ignores `fontWeight` on custom fonts. */
export const fonts = {
  medium: 'Montserrat_500Medium',
  semibold: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
  extrabold: 'Montserrat_800ExtraBold',
} as const;

const tabular: TextStyle = { fontVariant: ['tabular-nums'] };

export const typography = {
  display: { fontFamily: fonts.extrabold, fontSize: 40, lineHeight: 48, letterSpacing: -0.5, ...tabular },
  odometer: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 36, ...tabular },
  h1: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 36, letterSpacing: -0.3 },
  h2: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 28 },
  h3: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 24 },
  price: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, ...tabular },
  body: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, ...tabular },
  bodyLarge: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, ...tabular },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, ...tabular },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16, ...tabular },
  pill: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16 },
  eyebrow: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
} as const satisfies Record<string, TextStyle>;

/**
 * Limits for the system text size. Headlines and large numbers are big already,
 * so they grow less. Everything else goes up to 200%.
 */
export const maxFontScale = { headline: 1.3, text: 2 } as const;

/**
 * Below this width, measured in units of the user's text size, side-by-side content
 * stacks. One number covers both small screens and large text.
 */
export const compactWidth = 340;

/**
 * Reanimated 4 springs are critically damped by default (no bounce), so every
 * spring here sets its own physics. The default energyThreshold (6e-9) keeps a
 * settled spring "running" for over a second; 1e-5 ends it within 0.3% of the target.
 * All of them follow the system "reduce motion" setting (Reanimated's default).
 */
const energyThreshold = 1e-5;
export const springs = {
  /** Button under the finger. */
  press: { mass: 1, stiffness: 420, damping: 24, energyThreshold },
  /** Wear bars: a little overshoot, so the change is noticed. */
  bar: { mass: 1, stiffness: 120, damping: 14, energyThreshold },
  /** Rolling digits: no overshoot, or the neighbouring digit would show. */
  digit: { mass: 1, stiffness: 160, damping: 26, energyThreshold },
  /** Thumb of the car switcher. */
  thumb: { mass: 1, stiffness: 320, damping: 28, energyThreshold },
  /** Drawer: damping ratio 0.7, so it passes the open position by about 4% and settles. */
  drawerOpen: { mass: 1, stiffness: 200, damping: 20, energyThreshold },
  /** No bounce on the way out, it ends off the screen. */
  drawerClose: { mass: 1, stiffness: 200, damping: 28, overshootClamping: true, energyThreshold },
  /** Rows and sections changing places. */
  layout: { mass: 1, stiffness: 200, damping: 24, energyThreshold },
} as const;

/** In milliseconds. Opacity, delays and the chart line; anything else that moves uses a spring. */
export const durations = {
  fade: 180,
  /** Replaces the drawer spring when the system asks for reduced motion. */
  reduced: 150,
  /** Drawer content: wait for the panel to rise, then one block after another. */
  drawerLead: 120,
  stagger: 70,
  /** Drawing the cost line. */
  chart: 700,
  hud: 1000,
} as const;
