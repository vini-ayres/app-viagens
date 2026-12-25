import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { Brand, withOpacity } from '@/constants/style';
import { Spacing } from '@/constants/theme';

type CoverBackdropProps = {
  /** Cover photo; when missing, a faded airplane is drawn instead. */
  uri?: string;
  /** Size of the fallback airplane icon. */
  fallbackIconSize?: number;
};

/**
 * Fills its (relatively positioned, `overflow: hidden`) parent with the trip
 * cover photo plus a dark bottom gradient for legible overlaid text. Without
 * a photo it draws a subtle airplane over the parent's own dark background.
 */
export function CoverBackdrop({ uri, fallbackIconSize = 96 }: CoverBackdropProps) {
  if (!uri) {
    return (
      <View style={styles.fallbackIcon} pointerEvents="none">
        <SymbolView
          name={{ ios: 'airplane', android: 'flight', web: 'flight' }}
          size={fallbackIconSize}
          tintColor={withOpacity(Brand.primary, 0.18)}
        />
      </View>
    );
  }

  return (
    <>
      <Image source={{ uri }} style={styles.fill} contentFit="cover" transition={300} />
      <View style={[styles.fill, styles.gradient]} pointerEvents="none" />
    </>
  );
}

/** Text colors to use on top of a CoverBackdrop. */
export function coverTextColors(hasPhoto: boolean, theme: { text: string; textSecondary: string }) {
  return hasPhoto
    ? { primary: '#ffffff', secondary: 'rgba(255,255,255,0.85)' }
    : { primary: theme.text, secondary: theme.textSecondary };
}

const styles = StyleSheet.create({
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gradient: {
    experimental_backgroundImage:
      'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.55) 65%, rgba(0,0,0,0.85) 100%)',
  },
  fallbackIcon: {
    position: 'absolute',
    top: Spacing.three,
    left: Spacing.three,
  },
});
