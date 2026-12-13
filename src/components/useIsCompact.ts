import { useWindowDimensions } from 'react-native';

import { compactWidth } from '@/theme/tokens';

/** True on a small screen, with large system text, or both. */
export function useIsCompact(): boolean {
  const { width, fontScale } = useWindowDimensions();
  return width / fontScale < compactWidth;
}
