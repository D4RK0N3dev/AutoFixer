import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSpring,
} from 'react-native-reanimated';

import { colors, radius, springs } from '@/theme/tokens';

const SIZE = 120;
const PULSE_SCALE = 1.35;

/** Phase 1 probe: proves Reanimated springs run in Expo Go. Replaced in phase 3. */
export function PulsingSquare() {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) return;
    scale.set(withRepeat(withSpring(PULSE_SCALE, springs.pulse), -1, true));
    return () => cancelAnimation(scale);
  }, [reducedMotion, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return <Animated.View style={[styles.square, animatedStyle]} />;
}

const styles = StyleSheet.create({
  square: {
    width: SIZE,
    height: SIZE,
    borderRadius: radius.card,
    backgroundColor: colors.accent,
  },
});
