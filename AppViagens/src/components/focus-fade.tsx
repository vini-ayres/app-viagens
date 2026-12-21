import { useFocusEffect } from 'expo-router';
import { useCallback, type PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

/** Fades its content in every time the screen gains focus (e.g. on tab switch). */
export function FocusFade({ children }: PropsWithChildren) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(8);

  useFocusEffect(
    useCallback(() => {
      opacity.set(0);
      translateY.set(8);
      opacity.set(withTiming(1, { duration: 280 }));
      translateY.set(withTiming(0, { duration: 280 }));
    }, [opacity, translateY])
  );

  const style = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: translateY.get() }],
  }));

  return <Animated.View style={[styles.fill, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
