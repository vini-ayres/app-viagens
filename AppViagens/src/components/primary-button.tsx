import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { ThemedText } from './themed-text';

import { Brand, PRIMARY_GRADIENT, Radius, Shadow } from '@/constants/style';
import { Spacing } from '@/constants/theme';
import type { SymbolName } from '@/utils/symbol';

type Variant = 'primary' | 'secondary' | 'destructive';

type PrimaryButtonProps = {
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  variant?: Variant;
  icon?: SymbolName;
  fullWidth?: boolean;
};

const VARIANT_BACKGROUND: Record<Variant, string> = {
  primary: Brand.primary,
  secondary: 'transparent',
  destructive: Brand.danger,
};

export const ADD_ICON: SymbolName = { ios: 'plus', android: 'add', web: 'add' };

export function PrimaryButton({
  label,
  onPress,
  disabled,
  variant = 'primary',
  icon,
  fullWidth,
}: PrimaryButtonProps) {
  const isSecondary = variant === 'secondary';

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: VARIANT_BACKGROUND[variant] },
        variant === 'primary' && styles.gradient,
        variant === 'primary' && styles.shadow,
        isSecondary && styles.secondaryBorder,
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}>
      <View style={styles.content}>
        {icon && (
          <SymbolView
            name={icon}
            size={16}
            weight="bold"
            tintColor={isSecondary ? undefined : Brand.onPrimary}
          />
        )}
        <ThemedText
          type="smallBold"
          themeColor={isSecondary ? 'text' : undefined}
          style={isSecondary ? undefined : styles.lightLabel}>
          {label}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  gradient: {
    experimental_backgroundImage: PRIMARY_GRADIENT,
  },
  shadow: {
    ...Shadow.card,
    shadowColor: Brand.primary,
    shadowOpacity: 0.3,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  secondaryBorder: {
    borderWidth: 1,
    borderColor: '#60646C',
  },
  lightLabel: {
    color: Brand.onPrimary,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
