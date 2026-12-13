import { useEffect } from 'react';
import {
  PixelRatio,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type TextStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { formatNumber } from '@/domain/format';
import { colors, maxFontScale, springs, typography } from '@/theme/tokens';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

interface RollingNumberProps {
  value: number;
  variant: 'display' | 'odometer';
  color?: string;
  /** Overrides the system text size, for rows that must fit a given width. */
  fontScale?: number;
}

/**
 * A number whose digits roll like a mechanical odometer. It relies on tabular
 * figures: every digit has the same width, so nothing shifts sideways.
 *
 * Put it in a row with `alignItems: 'baseline'` to line up with the text next to it,
 * and in a view with an `accessibilityLabel`.
 */
export function RollingNumber({
  value,
  variant,
  color = colors.ink,
  fontScale: fixedScale,
}: RollingNumberProps) {
  // The columns need a known height, so the system text size is applied by hand.
  const systemScale = Math.min(useWindowDimensions().fontScale, maxFontScale.headline);
  const fontScale = fixedScale ?? systemScale;
  const base = typography[variant];
  // Whole physical pixels. With a fraction, every digit in a column is rounded on its own,
  // the error adds up, and an 8 ends up visibly lower than a 0.
  const height = PixelRatio.roundToNearestPixel(base.lineHeight * fontScale);
  const textStyle: TextStyle = {
    ...base,
    fontSize: base.fontSize * fontScale,
    lineHeight: height,
    height,
    color,
    includeFontPadding: false,
  };
  const characters = [...formatNumber(value)];

  return (
    <View
      style={styles.row}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {characters.map((character, index) => {
        // Keyed from the right, so units stay units when the number gets longer.
        const key = characters.length - index;
        return /\d/.test(character) ? (
          <DigitColumn key={key} digit={Number(character)} height={height} textStyle={textStyle} />
        ) : (
          <Text key={key} allowFontScaling={false} style={textStyle}>
            {character}
          </Text>
        );
      })}
    </View>
  );
}

interface DigitColumnProps {
  digit: number;
  height: number;
  textStyle: TextStyle;
}

function DigitColumn({ digit, height, textStyle }: DigitColumnProps) {
  const position = useSharedValue(digit);

  useEffect(() => {
    position.set(withSpring(digit, springs.digit));
  }, [digit, position]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -position.get() * height }],
  }));

  return (
    <View style={[styles.column, { height }]}>
      <Animated.View style={animatedStyle}>
        {DIGITS.map((entry) => (
          <Text key={entry} allowFontScaling={false} style={textStyle}>
            {entry}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline' },
  column: { overflow: 'hidden' },
});
