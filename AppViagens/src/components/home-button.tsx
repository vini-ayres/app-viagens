import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { Brand, Radius, withOpacity } from '@/constants/style';

/** Round blue house button that returns to the trips list from any trip screen. */
export function HomeButton() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Voltar para Minhas Viagens"
      hitSlop={8}
      onPress={() => router.dismissTo('/minhas-viagens')}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <SymbolView
        name={{ ios: 'house.fill', android: 'home', web: 'home' }}
        size={20}
        tintColor={Brand.primary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withOpacity(Brand.primary, 0.14),
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
});
