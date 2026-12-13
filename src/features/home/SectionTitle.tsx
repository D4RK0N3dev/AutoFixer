import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors } from '@/theme/tokens';

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.container}>
      <AppText variant="h2" accessibilityRole="header">
        {title}
      </AppText>
      {subtitle && <AppText color={colors.inkMuted}>{subtitle}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({ container: { gap: 2 } });
