import { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { StyleSheet, useWindowDimensions, View, type ViewInstance } from 'react-native';

import { Layout } from '@/constants/layout';
import { withOpacity } from '@/constants/style';
import { Spacing } from '@/constants/theme';
import { useTabBarClearance } from '@/hooks/use-tab-bar-clearance';
import { useTheme } from '@/hooks/use-theme';

const FADE_HEIGHT = 36;

type BottomActionBarProps = PropsWithChildren<{
  /** Reserve room for the floating tab bar. Disable on screens without tabs. */
  aboveTabBar?: boolean;
  /**
   * Let the bar overlap the bottom of the scroll area so content scrolls
   * behind the (transparent) button instead of being cut off above it. The
   * screen's scroll content must add `Layout.actionOverlap` bottom padding.
   */
  overlap?: boolean;
  /** Extra space below the button, for screens that want it a bit higher. */
  extraBottom?: number;
}>;

/**
 * Footer that hosts a screen's primary action. The distance to the floating
 * tab bar is measured from the bar's real position on screen, so the button
 * sits just above the tab bar with only `Layout.actionGap` between them.
 */
export function BottomActionBar({
  children,
  aboveTabBar = true,
  overlap = false,
  extraBottom = 0,
}: BottomActionBarProps) {
  const clearance = useTabBarClearance();
  const theme = useTheme();
  const { height: windowHeight } = useWindowDimensions();
  const ref = useRef<ViewInstance>(null);
  const [distanceToBottom, setDistanceToBottom] = useState(0);

  function measure() {
    ref.current?.measureInWindow((_x, y, _w, h) => {
      setDistanceToBottom(Math.max(0, Math.round(windowHeight - (y + h))));
    });
  }

  // Re-measure once entrance animations (which move the view) have settled.
  useEffect(() => {
    const timer = setTimeout(measure, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [windowHeight]);

  const reserved = aboveTabBar ? Math.max(0, clearance - distanceToBottom) : 0;

  return (
    <View
      ref={ref}
      onLayout={measure}
      pointerEvents="box-none"
      style={[
        styles.bar,
        { paddingBottom: Math.max(0, reserved - Layout.actionTrim) + Layout.actionGap + extraBottom },
        overlap && { marginTop: -Layout.actionOverlap },
      ]}>
      <View
        pointerEvents="none"
        style={[
          styles.fade,
          {
            experimental_backgroundImage: `linear-gradient(180deg, ${withOpacity(theme.background, 0)}, ${theme.background})`,
          },
        ]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fade: {
    position: 'absolute',
    top: -FADE_HEIGHT,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bar: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.two,
    gap: Layout.cardGap,
  },
});
