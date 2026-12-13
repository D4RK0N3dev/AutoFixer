import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { PressableScale } from '@/components/PressableScale';
import type { Question } from '@/domain/types';
import { haptics } from '@/lib/haptics';
import { colors, radius, spacing, touchTarget } from '@/theme/tokens';

interface AskAdamButtonProps {
  questions: Question[];
  /** Null when asked with the main button, without picking a question. */
  onAsk: (question: Question | null) => void;
}

export function AskAdamButton({ questions, onAsk }: AskAdamButtonProps) {
  return (
    <View style={styles.panel}>
      <View style={styles.texts}>
        <AppText variant="eyebrow" color={colors.accent}>
          Doradca AutoFixer
        </AppText>
        <AppText variant="h2" color={colors.onNavy} accessibilityRole="header">
          Nie wiesz, od czego zacząć?
        </AppText>
        <AppText color={colors.onNavyMuted}>Adam podpowie Ci krótko i konkretnie.</AppText>
      </View>
      <View style={styles.chips}>
        {questions.map((question) => (
          <PressableScale key={question.id} onPress={() => onAsk(question)} style={styles.chip}>
            <AppText variant="label" color={colors.onNavy}>
              {question.text}
            </AppText>
          </PressableScale>
        ))}
      </View>
      <Button
        label="Zapytaj Adama"
        iconBefore="headset"
        onPressIn={haptics.adamPressed}
        onPress={() => onAsk(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.navy,
  },
  texts: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: touchTarget - spacing.xs,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.navyBorder,
    borderRadius: radius.button,
    backgroundColor: colors.navyRaised,
  },
});
