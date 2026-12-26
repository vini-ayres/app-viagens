import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Surface } from './surface';
import { ThemedText } from './themed-text';

import type { LodgingMock } from '@/constants/lodging-mock';
import { Brand } from '@/constants/style';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * Visual-only lodging card (prototype). "Ver oferta" gives touch feedback but
 * deliberately does nothing: no link, browser or navigation.
 */
export function LodgingSuggestionCard({ lodging, width }: { lodging: LodgingMock; width: number }) {
  const theme = useTheme();

  return (
    <Surface style={[styles.card, { width }]}>
      <View style={styles.sourceRow}>
        <SymbolView
          name={{ ios: 'building.2', android: 'apartment', web: 'apartment' }}
          size={13}
          tintColor={theme.textSecondary}
        />
        <ThemedText type="small" themeColor="textSecondary">
          {lodging.source}
        </ThemedText>
      </View>

      <View style={styles.info}>
        <ThemedText type="smallBold" numberOfLines={2}>
          {lodging.hotel}
        </ThemedText>
        <View style={styles.ratingRow}>
          <SymbolView
            name={{ ios: 'star.fill', android: 'star', web: 'star' }}
            size={12}
            tintColor="#F5B33D"
          />
          <ThemedText type="small" themeColor="textSecondary">
            {lodging.rating}
          </ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          A partir de
        </ThemedText>
        <ThemedText type="smallBold">R$ {lodging.pricePerNight}/noite</ThemedText>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ver oferta de ${lodging.hotel} (exemplo ilustrativo)`}
        hitSlop={8}
        onPress={() => {}}
        style={({ pressed }) => [styles.offer, pressed && styles.offerPressed]}>
        <ThemedText type="smallBold" style={styles.offerLabel}>
          Ver oferta
        </ThemedText>
        <SymbolView
          name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
          size={12}
          weight="semibold"
          tintColor={Brand.primary}
        />
      </Pressable>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one + 2,
  },
  info: {
    gap: Spacing.one,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  offer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one + 2,
    alignSelf: 'flex-start',
  },
  offerPressed: {
    opacity: 0.55,
    transform: [{ scale: 0.95 }],
  },
  offerLabel: {
    color: Brand.primary,
  },
});
