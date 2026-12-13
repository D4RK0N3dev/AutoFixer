import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { RollingNumber } from '@/components/RollingNumber';
import { WearBar } from '@/components/WearBar';
import { describeRemaining, formatRemaining } from '@/domain/format';
import type { EvaluatedItem } from '@/domain/types';
import { colors, spacing, statusColors } from '@/theme/tokens';

interface AllGoodCardProps {
  /** The nearest upcoming item. */
  next: EvaluatedItem;
  note?: string;
}

/** The calm state: nothing to do, so nothing to press. */
export function AllGoodCard({ next, note }: AllGoodCardProps) {
  const remaining = describeRemaining(next);

  return (
    <Card style={styles.card}>
      <View style={styles.titleRow}>
        <IconTile
          name="check-circle"
          size={56}
          color={statusColors.ok.text}
          background={statusColors.ok.soft}
        />
        <View style={styles.title}>
          <AppText variant="h2" accessibilityRole="header">
            Wszystko w porządku
          </AppText>
          <AppText color={colors.inkMuted}>Nic nie musisz teraz robić.</AppText>
        </View>
      </View>

      <View style={styles.next}>
        <AppText variant="label">Najbliżej: {next.item.name.toLocaleLowerCase('pl')}</AppText>
        <View
          accessible
          accessibilityLabel={formatRemaining(next)}
          accessibilityLiveRegion="polite"
          style={styles.remaining}
        >
          <AppText color={colors.inkMuted}>za</AppText>
          <RollingNumber value={remaining.value} variant="display" />
          <AppText variant="h2">{remaining.unit}</AppText>
        </View>
        <WearBar wear={next.wear} status={next.status} height={8} />
      </View>

      {note && (
        <AppText color={colors.inkMuted} style={styles.note}>
          {note}
        </AppText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.lg },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1, gap: 2 },
  next: {
    gap: spacing.xs,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  remaining: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  note: {
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
