import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import type { ServiceStatus } from '@/domain/types';
import { colors, radius, springs, statusColors } from '@/theme/tokens';

const STATUS_STEP: Record<ServiceStatus, number> = { ok: 0, soon: 1, overdue: 2 };
const STATUS_FILLS = [statusColors.ok.fill, statusColors.soon.fill, statusColors.overdue.fill];

interface WearBarProps {
  /** 0 = just serviced, 1 = interval used up. */
  wear: number;
  status: ServiceStatus;
  height?: number;
}

/** Fills up as the interval is used. Decorative: the same information is always in text. */
export function WearBar({ wear, status, height = 6 }: WearBarProps) {
  const fill = useSharedValue(0);
  const statusStep = useSharedValue(STATUS_STEP[status]);

  useEffect(() => {
    fill.set(withSpring(wear, springs.bar));
    statusStep.set(withSpring(STATUS_STEP[status], springs.bar));
  }, [fill, status, statusStep, wear]);

  // Slides a full-width bar in from the left: transform only, no layout work per frame.
  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(statusStep.get(), [0, 1, 2], STATUS_FILLS),
    transform: [{ translateX: `${(Math.min(fill.get(), 1) - 1) * 100}%` }],
  }));

  return (
    <View
      style={[styles.track, { height }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[styles.fill, animatedStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { overflow: 'hidden', borderRadius: radius.pill, backgroundColor: colors.track },
  fill: { flex: 1, borderRadius: radius.pill },
});
