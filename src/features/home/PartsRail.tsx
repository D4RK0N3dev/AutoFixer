import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { SectionTitle } from './SectionTitle';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { formatPln } from '@/domain/format';
import type { Part, ServiceItem } from '@/domain/types';
import { colors, spacing } from '@/theme/tokens';

const CARD_WIDTH = 176;
/** Part of the screen a card may take, so the next one always peeks out. */
const MAX_SCREEN_SHARE = 0.75;

interface PartsRailProps {
  item: ServiceItem;
  onPartPress: (part: Part) => void;
}

export function PartsRail({ item, onPartPress }: PartsRailProps) {
  const { width, fontScale } = useWindowDimensions();
  const cardWidth = Math.min(CARD_WIDTH * Math.max(fontScale, 1), width * MAX_SCREEN_SHARE);

  return (
    <View style={styles.section}>
      <View style={styles.inset}>
        <SectionTitle title="Pasujące części" subtitle={item.name} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardWidth + spacing.md}
        decelerationRate="fast"
        contentContainerStyle={styles.rail}
      >
        {item.parts.map((part) => (
          <PressableScale
            key={part.id}
            onPress={() => onPartPress(part)}
            accessibilityLabel={`${part.brand}, ${part.name}, ${formatPln(part.pricePln)}`}
          >
            <Card style={[styles.card, { width: cardWidth }]}>
              <View style={styles.texts}>
                <AppText variant="h3">{part.brand}</AppText>
                <AppText variant="caption" color={colors.inkMuted}>
                  {part.name}
                </AppText>
              </View>
              <View style={styles.texts}>
                <AppText variant="price">{formatPln(part.pricePln)}</AppText>
                <View style={styles.fit}>
                  <Icon name="check-circle" color={colors.accent} size={14} strokeWidth={2} />
                  <AppText variant="caption">Pasuje po VIN</AppText>
                </View>
              </View>
            </Card>
          </PressableScale>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  inset: { paddingHorizontal: spacing.lg },
  // Vertical padding leaves room for the shadow, which the ScrollView would clip.
  rail: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  card: {
    flex: 1,
    justifyContent: 'space-between',
    gap: spacing.lg,
    padding: spacing.lg,
  },
  texts: { gap: spacing.xs },
  fit: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
