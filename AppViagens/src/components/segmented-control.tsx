import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';

import { Radius } from '@/constants/style';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type SegmentOption<T extends string> = { value: T; label: string };

export function SegmentedControl<T extends string>({
  options,
  selected,
  onSelect,
}: {
  options: SegmentOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundElement }]}>
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <Pressable key={option.value} style={styles.segment} onPress={() => onSelect(option.value)}>
            <View
              style={[styles.segmentInner, isSelected ? { backgroundColor: theme.background } : undefined]}>
              <ThemedText type="smallBold" themeColor={isSelected ? 'text' : 'textSecondary'}>
                {option.label}
              </ThemedText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: Radius.medium,
    padding: 4,
  },
  segment: {
    flex: 1,
  },
  segmentInner: {
    paddingVertical: Spacing.two,
    alignItems: 'center',
    borderRadius: Radius.small,
  },
});
