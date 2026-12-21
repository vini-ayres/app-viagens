import { StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';

import { BadgeColor, Radius } from '@/constants/style';
import { Spacing } from '@/constants/theme';

type BadgeVariant = keyof typeof BadgeColor;

export function Badge({ label, variant = 'neutral' }: { label: string; variant?: BadgeVariant }) {
  return (
    <View style={[styles.badge, { backgroundColor: BadgeColor[variant] }]}>
      <ThemedText type="small" style={styles.label}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
  },
  label: {
    color: '#ffffff',
    fontSize: 12,
    lineHeight: 16,
  },
});
