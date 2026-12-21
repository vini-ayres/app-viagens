import { StyleSheet } from 'react-native';

import { ThemedView, type ThemedViewProps } from './themed-view';

import { Radius, Shadow } from '@/constants/style';
import { Spacing } from '@/constants/theme';

export function Surface({ style, ...rest }: ThemedViewProps) {
  return <ThemedView type="backgroundElement" style={[styles.surface, style]} {...rest} />;
}

const styles = StyleSheet.create({
  surface: {
    borderRadius: Radius.large,
    padding: Spacing.three,
    ...Shadow.card,
  },
});
