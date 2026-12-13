import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from './Icon';

import { colors, radius } from '@/theme/tokens';

interface IconTileProps {
  name: IconName;
  size?: number;
  color?: string;
  background?: string;
}

/** Orange line icon on a soft peach tile, as in the "why us" section of the site. */
export function IconTile({
  name,
  size = 48,
  color = colors.accent,
  background = colors.accentSoft,
}: IconTileProps) {
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: background }]}>
      <Icon name={name} color={color} size={size * 0.66} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.tile,
    borderCurve: 'continuous',
  },
});
