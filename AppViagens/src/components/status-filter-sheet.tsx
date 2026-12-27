import { SymbolView } from 'expo-symbols';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from './themed-text';

import { Brand, Radius, withOpacity } from '@/constants/style';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type FilterOption<T extends string> = {
  value: T;
  label: string;
  count: number;
};

/** Round funnel button; turns blue and shows a dot while a filter is active. */
export function FilterButton({ active, onPress }: { active: boolean; onPress: () => void }) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={active ? 'Filtrar por status (filtro ativo)' : 'Filtrar por status'}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: active ? withOpacity(Brand.primary, 0.18) : theme.backgroundElement },
        pressed && styles.pressed,
      ]}>
      <SymbolView
        name={{
          ios: 'line.3.horizontal.decrease',
          android: 'filter_list',
          web: 'filter_list',
        }}
        size={18}
        weight="semibold"
        tintColor={active ? Brand.primary : theme.textSecondary}
      />
      {active && <View style={[styles.dot, { borderColor: theme.background }]} />}
    </Pressable>
  );
}

type StatusFilterSheetProps<T extends string> = {
  visible: boolean;
  title: string;
  options: FilterOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
  onClose: () => void;
};

/** Bottom sheet with single-selection options (with counts); closes on choice. */
export function StatusFilterSheet<T extends string>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: StatusFilterSheetProps<T>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} style={styles.backdrop}>
          <Pressable style={styles.fill} onPress={onClose} accessibilityLabel="Fechar filtro" />
        </Animated.View>

        <Animated.View
          entering={SlideInDown.duration(260)}
          exiting={SlideOutDown.duration(200)}
          style={[
            styles.sheet,
            { backgroundColor: theme.backgroundElement, paddingBottom: insets.bottom + Spacing.three },
          ]}>
          <View style={[styles.grabber, { backgroundColor: theme.backgroundSelected }]} />
          <ThemedText type="smallBold" style={styles.title}>
            {title}
          </ThemedText>

          {options.map((option) => {
            const isSelected = option.value === selected;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelect(option.value)}
                style={({ pressed }) => [
                  styles.row,
                  isSelected && { backgroundColor: withOpacity(Brand.primary, 0.14) },
                  pressed && styles.pressed,
                ]}>
                <ThemedText
                  themeColor={option.count === 0 && !isSelected ? 'textSecondary' : 'text'}
                  style={styles.rowLabel}>
                  {option.label}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {option.count}
                </ThemedText>
                <View style={styles.checkSlot}>
                  {isSelected && (
                    <SymbolView
                      name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                      size={16}
                      weight="bold"
                      tintColor={Brand.primary}
                    />
                  )}
                </View>
              </Pressable>
            );
          })}
        </Animated.View>
      </View>
    </Modal>
  );
}

const BUTTON_SIZE = 48;

const styles = StyleSheet.create({
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  dot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    backgroundColor: Brand.primary,
  },
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  fill: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: Radius.large + 4,
    borderTopRightRadius: Radius.large + 4,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    gap: Spacing.one,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: Spacing.two,
  },
  title: {
    paddingHorizontal: Spacing.two,
    paddingBottom: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.medium,
  },
  rowLabel: {
    flex: 1,
  },
  checkSlot: {
    width: 20,
    alignItems: 'center',
  },
});
