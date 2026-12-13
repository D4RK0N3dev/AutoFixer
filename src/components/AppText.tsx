import { Text, type TextProps } from 'react-native';

import { colors, maxFontScale, typography } from '@/theme/tokens';

export type TextVariant = keyof typeof typography;

const HEADLINES: readonly TextVariant[] = ['display', 'odometer', 'h1', 'h2'];

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: string;
}

/** The only text component: keeps font, line height, scaling and Android padding consistent. */
export function AppText({
  variant = 'body',
  color = colors.ink,
  style,
  ...props
}: AppTextProps) {
  return (
    <Text
      maxFontSizeMultiplier={
        HEADLINES.includes(variant) ? maxFontScale.headline : maxFontScale.text
      }
      {...props}
      style={[typography[variant], { color, includeFontPadding: false }, style]}
    />
  );
}
