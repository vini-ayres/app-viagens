import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { Brand, Radius, withOpacity } from '@/constants/style';

type HomeButtonProps = {
  /** Translucent dark circle with a white icon, for use on top of a photo. */
  onPhoto?: boolean;
};

/** Round house button that returns to the trips list from any trip screen. */
export function HomeButton({ onPhoto }: HomeButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Voltar para Minhas Viagens"
      hitSlop={8}
      onPress={() => router.dismissTo('/minhas-viagens')}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: onPhoto ? PHOTO_BUTTON_BACKGROUND : withOpacity(Brand.primary, 0.14) },
        pressed && styles.pressed,
      ]}>
      <SymbolView
        name={{ ios: 'house.fill', android: 'home', web: 'home' }}
        size={20}
        tintColor={onPhoto ? '#ffffff' : Brand.primary}
      />
    </Pressable>
  );
}

/** Shared by the round buttons drawn over cover photos. */
export const PHOTO_BUTTON_BACKGROUND = 'rgba(0,0,0,0.4)';

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
});
