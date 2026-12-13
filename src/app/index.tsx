import { StyleSheet, View } from 'react-native';

import { PulsingSquare } from '@/components/PulsingSquare';
import { colors } from '@/theme/tokens';

export default function HomeRoute() {
  return (
    <View style={styles.screen}>
      <PulsingSquare />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.navy,
  },
});
