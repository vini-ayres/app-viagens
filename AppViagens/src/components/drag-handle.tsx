import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';
import { useReorderableDrag } from 'react-native-reorderable-list';

import { useTheme } from '@/hooks/use-theme';

/** "Grip" icon: press and hold it, then drag the row to reorder the list. */
export function DragHandle() {
  const drag = useReorderableDrag();
  const theme = useTheme();

  return (
    <Pressable
      accessibilityLabel="Segure e arraste para reordenar"
      hitSlop={10}
      delayLongPress={120}
      onLongPress={drag}
      style={styles.handle}>
      <SymbolView
        name={{ ios: 'line.3.horizontal', android: 'drag_handle', web: 'drag_handle' }}
        size={18}
        tintColor={theme.textSecondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  handle: {
    paddingVertical: 4,
    paddingLeft: 4,
  },
});
