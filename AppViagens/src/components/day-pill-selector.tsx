import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Radius } from '@/constants/style';
import { Spacing } from '@/constants/theme';

export function DayPillSelector({
  days,
  selected,
  onSelect,
  formatLabel,
}: {
  days: string[];
  selected: string;
  onSelect: (date: string) => void;
  formatLabel: (date: string, index: number) => string;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {days.map((date, index) => {
        const isSelected = date === selected;
        return (
          <Pressable key={date} onPress={() => onSelect(date)}>
            <ThemedView
              type={isSelected ? 'backgroundSelected' : 'backgroundElement'}
              style={styles.pill}>
              <ThemedText type="small" themeColor={isSelected ? 'text' : 'textSecondary'}>
                {formatLabel(date, index)}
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
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  pill: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
  },
});
