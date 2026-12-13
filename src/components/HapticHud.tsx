import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from './AppText';
import { fadeIn, fadeOut } from './motion';

import { onHapticPlayed } from '@/lib/haptics';
import { colors, durations, radius, spacing } from '@/theme/tokens';

/**
 * Names each haptic for a second, so it can be seen in a screen recording.
 * Off unless EXPO_PUBLIC_SHOW_HAPTIC_HUD=1.
 */
export function HapticHud() {
  return process.env.EXPO_PUBLIC_SHOW_HAPTIC_HUD === '1' ? <Hud /> : null;
}

function Hud() {
  const insets = useSafeAreaInsets();
  const [played, setPlayed] = useState<{ id: number; name: string } | null>(null);

  useEffect(
    () => onHapticPlayed((name) => setPlayed((last) => ({ id: (last?.id ?? 0) + 1, name }))),
    [],
  );

  useEffect(() => {
    if (!played) return;
    const timer = setTimeout(() => setPlayed(null), durations.hud);
    return () => clearTimeout(timer);
  }, [played]);

  return (
    <View style={[styles.corner, { top: insets.top + spacing.sm }]} pointerEvents="none">
      {played && (
        <Animated.View key={played.id} entering={fadeIn} exiting={fadeOut} style={styles.badge}>
          <AppText variant="pill" color={colors.onNavy}>
            {played.name}
          </AppText>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  corner: { position: 'absolute', left: spacing.lg },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.navyBorder,
    borderRadius: radius.pill,
    backgroundColor: colors.navy,
  },
});
