import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { RollingNumber } from '@/components/RollingNumber';
import { StatusPill } from '@/components/StatusPill';
import { useIsCompact } from '@/components/useIsCompact';
import { WearBar } from '@/components/WearBar';
import { describeRemaining, formatDiy, formatDue, formatPln, formatRemaining } from '@/domain/format';
import { getDiyFromPln } from '@/domain/service';
import type { EvaluatedItem } from '@/domain/types';
import { colors, spacing, statusColors } from '@/theme/tokens';

interface PriorityCardProps {
  entry: EvaluatedItem;
  onShowParts: () => void;
}

/** The answer to "what does my car need first?". */
export function PriorityCard({ entry, onShowParts }: PriorityCardProps) {
  const { item, status, wear } = entry;
  const remaining = describeRemaining(entry);
  const diyFromPln = getDiyFromPln(item);
  const isCompact = useIsCompact();

  return (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        <AppText variant="eyebrow" color={colors.accentText}>
          Zrób najpierw
        </AppText>
        <StatusPill status={status} />
      </View>

      <View style={styles.titleRow}>
        <IconTile name={item.id} size={isCompact ? 48 : 56} />
        <AppText variant="h2" accessibilityRole="header" style={styles.title}>
          {item.name}
        </AppText>
      </View>

      <View style={styles.wear}>
        <View
          accessible
          accessibilityLabel={`${formatRemaining(entry)}. Termin: ${formatDue(entry)}`}
          accessibilityLiveRegion="polite"
          style={styles.remaining}
        >
          <RollingNumber
            value={remaining.value}
            variant="display"
            color={status === 'overdue' ? statusColors.overdue.text : colors.ink}
          />
          <AppText variant="h2">{remaining.unit}</AppText>
          <AppText color={colors.inkMuted}>{remaining.caption}</AppText>
        </View>
        <WearBar wear={wear} status={status} height={8} />
        <AppText variant="caption" color={colors.inkMuted}>
          Termin: {formatDue(entry)}
        </AppText>
      </View>

      <View style={[styles.options, isCompact && styles.optionsStacked]}>
        {diyFromPln !== null && (
          <Option
            stacked={isCompact}
            title="Zrobisz sam"
            price={`od ${formatPln(diyFromPln)}`}
            detail={formatDiy(item)}
          />
        )}
        {!isCompact && <View style={styles.divider} />}
        <Option
          stacked={isCompact}
          title="W warsztacie"
          price={`ok. ${formatPln(item.workshopPln)}`}
          detail="części i robocizna"
        />
      </View>

      <Button label="Zobacz pasujące części" iconAfter="arrow-right" onPress={onShowParts} />
    </Card>
  );
}

interface OptionProps {
  title: string;
  price: string;
  detail: string;
  stacked: boolean;
}

function Option({ title, price, detail, stacked }: OptionProps) {
  return (
    <View style={[styles.option, !stacked && styles.optionBeside]}>
      <AppText variant="caption" color={colors.inkMuted}>
        {title}
      </AppText>
      <AppText variant="price">{price}</AppText>
      <AppText variant="caption" color={colors.inkMuted}>
        {detail}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.lg },
  topRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1 },
  wear: { gap: spacing.sm },
  remaining: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 6 },
  options: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  optionsStacked: { flexDirection: 'column' },
  option: { gap: 2 },
  optionBeside: { flex: 1 },
  divider: { width: StyleSheet.hairlineWidth, backgroundColor: colors.border },
});
