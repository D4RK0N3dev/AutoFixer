import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { fadeIn } from './motion';

import type { ServiceStatus } from '@/domain/types';
import { radius, spacing, statusColors } from '@/theme/tokens';

const LOOK: Record<ServiceStatus, { icon: IconName; label: string }> = {
  ok: { icon: 'check', label: 'OK' },
  soon: { icon: 'clock', label: 'Wkrótce' },
  overdue: { icon: 'alert', label: 'Po terminie' },
};

/** Status is always color, icon and word together. */
export function StatusPill({ status }: { status: ServiceStatus }) {
  const { icon, label } = LOOK[status];
  const { text, soft } = statusColors[status];
  return (
    <Animated.View key={status} entering={fadeIn} style={[styles.pill, { backgroundColor: soft }]}>
      <Icon name={icon} color={text} size={14} strokeWidth={2.5} />
      <AppText variant="pill" color={text}>
        {label}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingLeft: spacing.sm,
    paddingRight: 10,
    borderRadius: radius.pill,
  },
});
