import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { SectionTitle } from './SectionTitle';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { fadeIn, fadeOut, layoutSpring } from '@/components/motion';
import { StatusPill } from '@/components/StatusPill';
import { useIsCompact } from '@/components/useIsCompact';
import { WearBar } from '@/components/WearBar';
import { formatRemaining } from '@/domain/format';
import type { EvaluatedItem } from '@/domain/types';
import { colors, spacing } from '@/theme/tokens';

interface ServiceListProps {
  title: string;
  entries: EvaluatedItem[];
}

export function ServiceList({ title, entries }: ServiceListProps) {
  return (
    <View style={styles.section}>
      <SectionTitle title={title} />
      <View style={styles.rows}>
        {entries.map((entry) => (
          // Keyed by item, so a row keeps its identity and slides to its new place,
          // also between cars.
          <Animated.View
            key={entry.item.id}
            layout={layoutSpring}
            entering={fadeIn}
            exiting={fadeOut}
          >
            <ServiceRow entry={entry} />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

function ServiceRow({ entry }: { entry: EvaluatedItem }) {
  const { item, status, wear } = entry;
  const isCompact = useIsCompact();
  return (
    <Card style={styles.row} accessible>
      <IconTile name={item.id} />
      <View style={styles.content}>
        <View style={[styles.headline, isCompact && styles.headlineStacked]}>
          <View style={[styles.texts, !isCompact && styles.textsBeside]}>
            <AppText variant="label">{item.name}</AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              {formatRemaining(entry)}
            </AppText>
          </View>
          <StatusPill status={status} />
        </View>
        <WearBar wear={wear} status={status} height={4} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  rows: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  content: { flex: 1, gap: spacing.sm },
  headline: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  headlineStacked: { flexDirection: 'column' },
  texts: { gap: 2 },
  textsBeside: { flex: 1 },
});
