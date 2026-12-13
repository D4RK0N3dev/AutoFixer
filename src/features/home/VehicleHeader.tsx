import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { CarSwitcher } from './CarSwitcher';
import { MileageRow } from './MileageRow';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { fadeIn } from '@/components/motion';
import type { Car } from '@/domain/types';
import { colors, spacing } from '@/theme/tokens';

interface VehicleHeaderProps {
  cars: Car[];
  car: Car;
  odometerKm: number;
  kmStep: number;
  canUndo: boolean;
  onSelectCar: (carId: string) => void;
  onAddKm: () => void;
  onUndoKm: () => void;
}

export function VehicleHeader({
  cars,
  car,
  odometerKm,
  kmStep,
  canUndo,
  onSelectCar,
  onAddKm,
  onUndoKm,
}: VehicleHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <AppText variant="eyebrow" color={colors.accent}>
          Moje auto
        </AppText>
        <CarSwitcher cars={cars} selectedId={car.id} onSelect={onSelectCar} />
      </View>

      <Animated.View key={car.id} entering={fadeIn} style={styles.identity}>
        <AppText variant="h1" color={colors.onNavy} accessibilityRole="header">
          {car.make} <AppText variant="h1" color={colors.accent}>{car.model}</AppText>
        </AppText>
        <View style={styles.facts}>
          <AppText color={colors.onNavyMuted}>
            {car.engine} · {car.powerHp} KM · {car.year}
          </AppText>
          {car.vinVerified && (
            <View style={styles.vin}>
              <Icon name="check-circle" color={colors.accent} size={16} strokeWidth={2} />
              <AppText color={colors.onNavy}>VIN sprawdzony</AppText>
            </View>
          )}
        </View>
      </Animated.View>

      <MileageRow
        odometerKm={odometerKm}
        kmStep={kmStep}
        canUndo={canUndo}
        onAddKm={onAddKm}
        onUndoKm={onUndoKm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.lg },
  // With large text the switcher moves to its own line.
  topRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  identity: { gap: spacing.xs },
  facts: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.xs },
  vin: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
