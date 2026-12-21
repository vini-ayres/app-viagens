import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { PrimaryButton, ADD_ICON } from './primary-button';
import { Surface } from './surface';
import { ThemedText } from './themed-text';

import { Brand, withOpacity } from '@/constants/style';
import { Fonts, Spacing } from '@/constants/theme';
import type { SymbolName } from '@/utils/symbol';

type EmptyStateProps = {
  icon: SymbolName;
  title: string;
  subtitle: string;
  tint?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon,
  title,
  subtitle,
  tint = Brand.primary,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <Animated.View entering={FadeInDown.duration(400)}>
      <Surface style={styles.card}>
        <View style={[styles.outerRing, { backgroundColor: withOpacity(tint, 0.1) }]}>
          <View style={[styles.innerCircle, { backgroundColor: withOpacity(tint, 0.18) }]}>
            <SymbolView name={icon} size={34} tintColor={tint} />
          </View>
        </View>

        <View style={styles.texts}>
          <ThemedText type="default" style={[styles.title, { fontFamily: Fonts.rounded }]}>
            {title}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.subtitle}>
            {subtitle}
          </ThemedText>
        </View>

        {actionLabel && onAction && (
          <PrimaryButton label={actionLabel} icon={ADD_ICON} onPress={onAction} />
        )}
      </Surface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.five,
    paddingHorizontal: Spacing.four,
  },
  outerRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    alignItems: 'center',
    gap: Spacing.one,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 280,
  },
});
