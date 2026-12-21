import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Badge } from './badge';
import { Surface } from './surface';
import { ThemedText } from './themed-text';

import { Radius, withOpacity } from '@/constants/style';
import { Spacing } from '@/constants/theme';
import type { SymbolName } from '@/utils/symbol';

type CategoryIconTileProps = {
  icon: SymbolName;
  tint: string;
  label: string;
  count: number;
  selected?: boolean;
  /** Position in the grid, used to stagger the entrance animation. */
  index?: number;
  onPress?: () => void;
};

export function CategoryIconTile({
  icon,
  tint,
  label,
  count,
  selected,
  index = 0,
  onPress,
}: CategoryIconTileProps) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 60).duration(350)} style={styles.wrapper}>
      <Pressable onPress={onPress}>
        {({ pressed }) => (
          <Surface
            style={[
              styles.tile,
              selected ? { borderColor: tint, borderWidth: 2 } : undefined,
              pressed ? styles.pressed : undefined,
            ]}>
            <View style={styles.topRow}>
              <View style={[styles.iconChip, { backgroundColor: withOpacity(tint, 0.15) }]}>
                <SymbolView name={icon} size={20} tintColor={tint} />
              </View>
              <Badge label="Offline" variant="success" />
            </View>
            <ThemedText type="smallBold" style={styles.label}>
              {label}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {count} {count === 1 ? 'arquivo' : 'arquivos'}
            </ThemedText>
          </Surface>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '47.5%',
    flexGrow: 1,
  },
  tile: {
    gap: Spacing.two,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconChip: {
    width: 40,
    height: 40,
    borderRadius: Radius.small,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: Spacing.half,
  },
});
