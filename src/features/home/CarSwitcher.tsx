import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutRectangle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import type { Car } from '@/domain/types';
import { colors, radius, spacing, springs } from '@/theme/tokens';

interface CarSwitcherProps {
  cars: Car[];
  selectedId: string;
  onSelect: (carId: string) => void;
}

/** Segments are as wide as their names need, so the thumb follows measured positions. */
export function CarSwitcher({ cars, selectedId, onSelect }: CarSwitcherProps) {
  const [segments, setSegments] = useState<Record<string, LayoutRectangle>>({});
  const selected = segments[selectedId];
  const x = useSharedValue<number | null>(null);
  const width = useSharedValue(0);

  useEffect(() => {
    if (!selected) return;
    if (x.get() === null) {
      // First layout: appear in place instead of sliding in.
      x.set(selected.x);
      width.set(selected.width);
      return;
    }
    x.set(withSpring(selected.x, springs.thumb));
    width.set(withSpring(selected.width, springs.thumb));
  }, [selected, width, x]);

  const thumbStyle = useAnimatedStyle(() => ({
    width: width.get(),
    transform: [{ translateX: x.get() ?? 0 }],
  }));

  return (
    <View style={styles.track} accessibilityRole="tablist">
      <View style={styles.row}>
        <Animated.View style={[styles.thumb, thumbStyle]} />
        {cars.map((car) => {
          const isSelected = car.id === selectedId;
          return (
            <Pressable
              key={car.id}
              onPress={() => onSelect(car.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${car.make} ${car.model}`}
              hitSlop={{ top: 6, bottom: 6 }}
              onLayout={(event) => {
                const { layout } = event.nativeEvent;
                setSegments((previous) => ({ ...previous, [car.id]: layout }));
              }}
              style={styles.segment}
            >
              <AppText variant="label" color={isSelected ? colors.ink : colors.onNavyMuted}>
                {car.make}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { padding: 3, borderRadius: radius.card, backgroundColor: colors.navyRaised },
  row: { flexDirection: 'row' },
  thumb: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: radius.button,
    backgroundColor: colors.surface,
  },
  segment: {
    minWidth: 88,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
});
