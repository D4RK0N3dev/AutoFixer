import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { buildLinePath } from './linePath';

import { AppText } from '@/components/AppText';
import type { CostPoint } from '@/domain/costs';
import { formatPln } from '@/domain/format';
import { colors, durations, spacing } from '@/theme/tokens';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const CHART_HEIGHT = 88;
/** Room for the end dot and the line width, so nothing is clipped. */
const INSET = 6;
const DOT_RADIUS = 5;

interface CostChartProps {
  series: CostPoint[];
  /** When to start drawing, counted from mount. */
  delayMs: number;
}

/** What the car has cost in the last 12 months, month by month, as a running total. */
export function CostChart({ series, delayMs }: CostChartProps) {
  const [width, setWidth] = useState(0);
  const totalPln = series.at(-1)?.totalPln ?? 0;

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={`Koszty serwisu z 12 miesięcy: ${formatPln(totalPln)}`}
    >
      <View style={styles.headline}>
        <View style={styles.texts}>
          <AppText variant="h3">Koszty serwisu</AppText>
          <AppText variant="caption" color={colors.inkMuted}>
            Suma z ostatnich 12 miesięcy
          </AppText>
        </View>
        <AppText variant="price">{formatPln(totalPln)}</AppText>
      </View>

      <View style={styles.chart} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && (
          <DrawnLine values={series.map((point) => point.totalPln)} width={width} delayMs={delayMs} />
        )}
      </View>

      <View style={styles.axis}>
        {[series[0], series[Math.floor(series.length / 2)], series.at(-1)].map(
          (point, index) =>
            point && (
              <AppText key={index} variant="caption" color={colors.inkMuted}>
                {point.month}
              </AppText>
            ),
        )}
      </View>
    </View>
  );
}

function DrawnLine({ values, width, delayMs }: { values: number[]; width: number; delayMs: number }) {
  const line = buildLinePath(values, width - 2 * INSET, CHART_HEIGHT - 2 * INSET);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(
      withDelay(
        delayMs,
        withTiming(1, { duration: durations.chart, easing: Easing.inOut(Easing.cubic) }),
      ),
    );
  }, [delayMs, progress]);

  const lineProps = useAnimatedProps(() => ({
    strokeDashoffset: line.length * (1 - progress.get()),
  }));
  // The dot lands when the line gets there.
  const dotProps = useAnimatedProps(() => ({
    r: DOT_RADIUS * Math.max(0, (progress.get() - 0.9) * 10),
  }));

  return (
    <Svg
      width={width}
      height={CHART_HEIGHT}
      viewBox={`${-INSET} ${-INSET} ${width} ${CHART_HEIGHT}`}
      fill="none"
    >
      <Line
        x1={0}
        x2={width - 2 * INSET}
        y1={CHART_HEIGHT - 2 * INSET}
        y2={CHART_HEIGHT - 2 * INSET}
        stroke={colors.border}
        strokeWidth={1}
      />
      <AnimatedPath
        d={line.d}
        stroke={colors.accent}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={[line.length, line.length]}
        animatedProps={lineProps}
      />
      <AnimatedCircle
        cx={line.end.x}
        cy={line.end.y}
        fill={colors.accent}
        animatedProps={dotProps}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  headline: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  texts: { flex: 1 },
  chart: { height: CHART_HEIGHT },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
});
