import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Distance from the physical bottom of the screen up to the top edge of the
 * floating NativeTabs bar. Anything placed below this line is covered by it.
 */
export function useTabBarClearance(): number {
  const insets = useSafeAreaInsets();
  return Platform.OS === 'ios' ? insets.bottom + 49 : 80;
}
