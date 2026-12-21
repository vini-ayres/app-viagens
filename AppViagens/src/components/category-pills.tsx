import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Spacing } from '@/constants/theme';

type CategoryOption<T extends string> = {
  value: T;
  label: string;
};

type CategoryPillsProps<T extends string> = {
  options: CategoryOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
};

// Scrolls horizontally instead of wrapping to a new line, so pills always
// sit side by side in a single row and never stack on top of other UI.
export function CategoryPills<T extends string>({ options, selected, onSelect }: CategoryPillsProps<T>) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <Pressable key={option.value} onPress={() => onSelect(option.value)}>
            <ThemedView
              type={isSelected ? 'backgroundSelected' : 'backgroundElement'}
              style={styles.pill}>
              <ThemedText type="small" themeColor={isSelected ? 'text' : 'textSecondary'}>
                {option.label}
              </ThemedText>
            </ThemedView>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  pill: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.four,
  },
});
