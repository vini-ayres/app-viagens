import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from './themed-text';

import { Radius } from '@/constants/style';
import { useTheme } from '@/hooks/use-theme';

type StatusPillProps = {
  label: string;
  /** Color of the status dot. */
  color: string;
  /** Translucent dark style for use on top of a photo. */
  onPhoto?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function StatusPill({ label, color, onPhoto, style }: StatusPillProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: onPhoto ? 'rgba(0,0,0,0.45)' : theme.backgroundSelected },
        style,
      ]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <ThemedText style={[styles.label, { color: onPhoto ? '#ffffff' : theme.text }]}>{label}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
});
