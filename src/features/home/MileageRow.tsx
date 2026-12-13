import { StyleSheet, useWindowDimensions, View, type TextStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { RollingNumber } from '@/components/RollingNumber';
import { formatKm, formatNumber } from '@/domain/format';
import { colors, durations, maxFontScale, radius, spacing, touchTarget, typography } from '@/theme/tokens';

/**
 * Space the row needs, in points, for a six-digit mileage: text at 100% size
 * (with and without "km" on the button) and the parts that do not scale.
 */
const TEXT_WIDTH = { full: 208, short: 182 } as const;
const FIXED_WIDTH = 118;

/** Picks the text size that keeps everything on one line on any screen. */
function fitRow(screenWidth: number, fontScale: number) {
  const free = screenWidth - 2 * spacing.lg - FIXED_WIDTH;
  const wanted = Math.min(fontScale, maxFontScale.headline);
  const showUnit = free / TEXT_WIDTH.full >= wanted;
  return { showUnit, scale: showUnit ? wanted : Math.min(wanted, free / TEXT_WIDTH.short) };
}

interface MileageRowProps {
  odometerKm: number;
  kmStep: number;
  canUndo: boolean;
  onAddKm: () => void;
  onUndoKm: () => void;
}

/** Mileage and its controls. Nothing here ever moves: the undo button has a reserved place. */
export function MileageRow({ odometerKm, kmStep, canUndo, onAddKm, onUndoKm }: MileageRowProps) {
  const { width, fontScale } = useWindowDimensions();
  const { showUnit, scale } = fitRow(width, fontScale);
  const labelSize: TextStyle = {
    fontSize: typography.label.fontSize * scale,
    lineHeight: typography.label.lineHeight * scale,
  };

  return (
    <View style={styles.row}>
      <View
        accessible
        accessibilityLabel={`Przebieg ${formatKm(odometerKm)}`}
        accessibilityLiveRegion="polite"
      >
        <AppText variant="caption" color={colors.onNavyMuted}>
          Przebieg
        </AppText>
        <View style={styles.mileage}>
          <RollingNumber
            value={odometerKm}
            variant="odometer"
            color={colors.onNavy}
            fontScale={scale}
          />
          <AppText
            variant="label"
            color={colors.onNavyMuted}
            allowFontScaling={false}
            style={labelSize}
          >
            km
          </AppText>
        </View>
      </View>

      <View style={styles.actions}>
        <Animated.View
          style={{
            opacity: canUndo ? 1 : 0,
            transitionProperty: 'opacity',
            transitionDuration: durations.fade,
          }}
          pointerEvents={canUndo ? 'auto' : 'none'}
          accessibilityElementsHidden={!canUndo}
          importantForAccessibility={canUndo ? 'auto' : 'no-hide-descendants'}
        >
          <PressableScale
            onPress={onUndoKm}
            disabled={!canUndo}
            accessibilityLabel={`Cofnij ${kmStep} km`}
            style={[styles.action, styles.undo]}
          >
            <Icon name="undo" color={colors.onNavy} size={22} strokeWidth={2} />
          </PressableScale>
        </Animated.View>
        <PressableScale
          onPress={onAddKm}
          accessibilityLabel={`Dodaj ${kmStep} km do przebiegu`}
          style={[styles.action, styles.add]}
        >
          <Icon name="plus" color={colors.onNavy} size={18} strokeWidth={2.5} />
          <AppText
            variant="label"
            color={colors.onNavy}
            allowFontScaling={false}
            style={labelSize}
          >
            {showUnit ? formatKm(kmStep) : formatNumber(kmStep)}
          </AppText>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  mileage: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.button,
  },
  undo: { width: touchTarget },
  add: {
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.navyBorder,
    backgroundColor: colors.navyRaised,
  },
});
