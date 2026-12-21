import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Brand, Radius } from '@/constants/style';
import { useTheme } from '@/hooks/use-theme';

export function ProgressBar({ progress, tint = Brand.primary }: { progress: number; tint?: string }) {
  const theme = useTheme();
  const clamped = Math.max(0, Math.min(1, progress));
  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.set(withTiming(clamped, { duration: 450 }));
  }, [clamped, animatedProgress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${animatedProgress.get() * 100}%`,
  }));

  return (
    <View style={[styles.track, { backgroundColor: theme.backgroundSelected }]}>
      <Animated.View style={[styles.fill, { backgroundColor: tint }, fillStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
});
