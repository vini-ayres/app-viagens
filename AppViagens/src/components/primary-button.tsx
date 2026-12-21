import { Pressable, StyleSheet, type GestureResponderEvent } from 'react-native';

import { ThemedText } from './themed-text';

import { Spacing } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'destructive';

type PrimaryButtonProps = {
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  variant?: Variant;
};

const VARIANT_BACKGROUND: Record<Variant, string> = {
  primary: '#208AEF',
  secondary: 'transparent',
  destructive: '#D64545',
};

export function PrimaryButton({ label, onPress, disabled, variant = 'primary' }: PrimaryButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: VARIANT_BACKGROUND[variant] },
        variant === 'secondary' && styles.secondaryBorder,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}>
      <ThemedText
        type="smallBold"
        themeColor={variant === 'secondary' ? 'text' : undefined}
        style={variant !== 'secondary' ? styles.lightLabel : undefined}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBorder: {
    borderWidth: 1,
    borderColor: '#60646C',
  },
  lightLabel: {
    color: '#ffffff',
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.8,
  },
});
