import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { Layout } from '@/constants/layout';
import { Spacing } from '@/constants/theme';
import { useTabBarClearance } from '@/hooks/use-tab-bar-clearance';

type BottomActionBarProps = PropsWithChildren<{
  /** Reserve room for the floating tab bar. Disable on screens without tabs. */
  aboveTabBar?: boolean;
}>;

/**
 * Footer that hosts a screen's primary action. It is a normal flex child, so
 * it sits below the scrollable content and — with `aboveTabBar` — always
 * clears the floating tab bar by a fixed gap.
 */
export function BottomActionBar({ children, aboveTabBar = true }: BottomActionBarProps) {
  const clearance = useTabBarClearance();

  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: (aboveTabBar ? clearance : 0) + Layout.actionGap },
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.two,
    gap: Layout.cardGap,
  },
});
