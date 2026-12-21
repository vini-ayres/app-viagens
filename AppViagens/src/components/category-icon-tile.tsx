import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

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
  onPress?: () => void;
};

export function CategoryIconTile({ icon, tint, label, count, selected, onPress }: CategoryIconTileProps) {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <Surface style={[styles.tile, selected ? { borderColor: tint, borderWidth: 2 } : undefined]}>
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexBasis: '48%',
  },
  tile: {
    gap: Spacing.two,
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
