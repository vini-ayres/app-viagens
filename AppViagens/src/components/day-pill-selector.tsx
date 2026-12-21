import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Brand, Radius } from '@/constants/style';
import { Spacing } from '@/constants/theme';

export function DayPillSelector({
  days,
  selected,
  onSelect,
  formatLabel,
  markedDays = [],
}: {
  days: string[];
  selected: string;
  onSelect: (date: string) => void;
  formatLabel: (date: string, index: number) => string;
  /** Days that have at least one item; shown with a small dot. */
  markedDays?: string[];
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
              {markedDays.includes(date) && <View style={styles.dot} />}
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
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Brand.primary,
  },
});
