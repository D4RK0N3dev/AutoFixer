import type { ReactNode } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

/** Line icons on a 24-point grid, drawn for this app in the style of the AutoFixer site. */
const shapes = {
  check: <Path d="M5 12.5l4.5 4.5L19 7.5" />,
  'check-circle': (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M8 12.4l2.8 2.8L16 9.6" />
    </>
  ),
  clock: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7v5.2l3.4 2" />
    </>
  ),
  alert: (
    <>
      <Path d="M12 4L2.8 19.5h18.4z" />
      <Path d="M12 10v4.2M12 16.9v.1" />
    </>
  ),
  close: <Path d="M6 6l12 12M18 6L6 18" />,
  plus: <Path d="M12 5v14M5 12h14" />,
  undo: <Path d="M8.5 5L4 9.5 8.5 14M4 9.5h10a5.5 5.5 0 0 1 0 11h-3" />,
  'arrow-right': <Path d="M4 12h16M14 6l6 6-6 6" />,
  headset: (
    <>
      <Path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <Rect x={3} y={13} width={4.5} height={6.5} rx={1.8} />
      <Rect x={16.5} y={13} width={4.5} height={6.5} rx={1.8} />
      <Path d="M19 19.5c0 1.4-1.6 2-4.5 2" />
    </>
  ),
  'front-pads': (
    <>
      <Path d="M14 3.7A8.7 8.7 0 1 0 14 20.3" />
      <Circle cx={11} cy={12} r={3} />
      <Path d="M15.6 7L18.4 4c4.1 4.2 4.1 11.8 0 16l-2.8-3c2.2-2.9 2.2-7.1 0-10z" />
    </>
  ),
  'front-discs': (
    <>
      <Circle cx={12} cy={12} r={9.5} />
      <Circle cx={12} cy={12} r={3.5} />
      <Path d="M12 5.2v.1M12 18.7v.1M5.2 12h.1M18.7 12h.1M7.2 7.2l.1.1M16.7 16.7l.1.1M16.8 7.2l-.1.1M7.3 16.7l-.1.1" />
    </>
  ),
  'brake-fluid': (
    <>
      <Path d="M12 2.5s7.2 6.9 7.2 12a7.2 7.2 0 0 1-14.4 0c0-5.1 7.2-12 7.2-12z" />
      <Path d="M12 18.2a3.7 3.7 0 0 1-3.7-3.7" />
    </>
  ),
  'timing-belt': (
    <>
      <Circle cx={6.5} cy={6.5} r={1.3} />
      <Circle cx={15.8} cy={15.8} r={2.6} />
      <Path d="M3.18 8.91A4.1 4.1 0 1 1 8.91 3.18L19.42 10.83A6.15 6.15 0 1 1 10.83 19.42z" />
    </>
  ),
  oil: (
    <>
      <Path d="M8.5 2.5h6V6l4 3.3c.7.6 1 1.3 1 2.2v8a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2z" />
      <Path d="M12 11.2s2.7 2.5 2.7 4.4a2.7 2.7 0 0 1-5.4 0c0-1.9 2.7-4.4 2.7-4.4z" />
    </>
  ),
  'cabin-filter': (
    <>
      <Rect x={2.5} y={4} width={19} height={16} rx={2} />
      <Path d="M7 8v8M10.33 8v8M13.67 8v8M17 8v8" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof shapes;

interface IconProps {
  name: IconName;
  color: string;
  size?: number;
  strokeWidth?: number;
}

/** Decorative: the text next to it carries the meaning for screen readers. */
export function Icon({ name, color, size = 24, strokeWidth = 1.75 }: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
    >
      {shapes[name]}
    </Svg>
  );
}
