import { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import { durations, springs } from '@/theme/tokens';

/** Layout animations shared by every section, so the whole screen moves as one. */
export const layoutSpring = LinearTransition.springify()
  .mass(springs.layout.mass)
  .stiffness(springs.layout.stiffness)
  .damping(springs.layout.damping)
  .energyThreshold(springs.layout.energyThreshold);

export const fadeIn = FadeIn.duration(durations.fade);
export const fadeOut = FadeOut.duration(durations.fade);
