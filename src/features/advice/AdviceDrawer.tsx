import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { CostChart } from './CostChart';

import brakePhoto from '@/assets/brake.jpg';
import { AppText } from '@/components/AppText';
import { Drawer } from '@/components/Drawer';
import { IconTile } from '@/components/IconTile';
import { getCostSeries } from '@/domain/costs';
import type { Car, Tip } from '@/domain/types';
import { haptics } from '@/lib/haptics';
import { colors, durations, radius, spacing, springs } from '@/theme/tokens';

/** Blocks come in one after another, while the panel is still rising. */
const blockDelay = (index: number) => durations.drawerLead + index * durations.stagger;
const enterBlock = (index: number) =>
  FadeInDown.delay(blockDelay(index))
    .springify()
    .mass(springs.layout.mass)
    .stiffness(springs.layout.stiffness)
    .damping(springs.layout.damping);

interface AdviceDrawerProps {
  tip: Tip;
  car: Car;
  today: Date;
  onClosed: () => void;
}

/** "Porada Adama": one tip, a photo and what the car has cost so far. */
export function AdviceDrawer({ tip, car, today, onClosed }: AdviceDrawerProps) {
  return (
    <Drawer
      title={
        <View style={styles.adam}>
          <IconTile name="headset" size={40} />
          <AppText variant="h3">Porada Adama</AppText>
        </View>
      }
      onOpened={haptics.drawerOpened}
      onCloseThreshold={haptics.closeThresholdPassed}
      onClose={haptics.drawerClosed}
      onClosed={onClosed}
    >
      <View style={styles.content}>
        <Animated.View entering={enterBlock(0)} style={styles.tip}>
          <AppText variant="h2" accessibilityRole="header">
            {tip.title}
          </AppText>
          <AppText variant="bodyLarge">{tip.body}</AppText>
        </Animated.View>

        <Animated.View entering={enterBlock(1)}>
          <Image
            source={brakePhoto}
            style={styles.photo}
            contentFit="cover"
            accessibilityLabel="Tarcza hamulcowa z zaciskiem"
          />
        </Animated.View>

        <Animated.View entering={enterBlock(2)}>
          <CostChart
            series={getCostSeries(car.costHistory, today)}
            delayMs={blockDelay(2) + durations.stagger}
          />
        </Animated.View>
      </View>
    </Drawer>
  );
}

const styles = StyleSheet.create({
  adam: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  content: { gap: spacing.xl, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  tip: { gap: spacing.sm },
  photo: {
    width: '100%',
    aspectRatio: 2.1,
    borderRadius: radius.card,
    backgroundColor: colors.background,
  },
});
