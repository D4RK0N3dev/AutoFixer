import { StyleSheet } from 'react-native';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';

import { colors, radius, spacing, touchTarget } from '@/theme/tokens';

interface ButtonProps {
  label: string;
  onPress: () => void;
  onPressIn?: () => void;
  iconBefore?: IconName;
  iconAfter?: IconName;
}

/** The orange call to action. */
export function Button({ label, onPress, onPressIn, iconBefore, iconAfter }: ButtonProps) {
  return (
    <PressableScale
      onPress={onPress}
      onPressIn={onPressIn}
      pressedScale={0.975}
      style={styles.button}
    >
      {iconBefore && <Icon name={iconBefore} color={colors.onAccent} size={20} strokeWidth={2} />}
      <AppText variant="h3" color={colors.onAccent} style={styles.label}>
        {label}
      </AppText>
      {iconAfter && <Icon name={iconAfter} color={colors.onAccent} size={18} strokeWidth={2} />}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  label: { flexShrink: 1, textAlign: 'center' },
  button: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.button,
    backgroundColor: colors.accent,
  },
});
