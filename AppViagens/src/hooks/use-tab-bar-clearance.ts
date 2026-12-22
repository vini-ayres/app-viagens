import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Distance from the physical bottom of the screen up to the top edge of the
 * floating NativeTabs bar. Anything placed below this line is covered by it.
 * Returns 0 while the keyboard is open, since it hides the tab bar and the
 * content should sit right above the keyboard.
 */
export function useTabBarClearance(): number {
  const insets = useSafeAreaInsets();
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, () => setIsKeyboardOpen(true));
    const hide = Keyboard.addListener(hideEvent, () => setIsKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  if (isKeyboardOpen) return 0;
  return Platform.OS === 'ios' ? insets.bottom + 49 : 80;
}
