import { BottomTabBar, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React, { useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../theme/colors';

import { TAB_BAR_DOCK } from './tabBarTokens';

const ZERO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 } as const;

/**
 * Anchors the system tab row to the physical bottom edge, applies home-indicator padding
 * on the shell (not duplicated inside `BottomTabBar`), and draws a docked elevated surface.
 */
export function MainTabBar(props: BottomTabBarProps) {
  const safe = useSafeAreaInsets();

  const shellMetrics = useMemo(
    () => ({
      marginLeft: TAB_BAR_DOCK.horizontalGutter + safe.left,
      marginRight: TAB_BAR_DOCK.horizontalGutter + safe.right,
      paddingTop: TAB_BAR_DOCK.paddingTop,
      paddingBottom: safe.bottom + TAB_BAR_DOCK.innerBottomPad,
    }),
    [safe.bottom, safe.left, safe.right],
  );

  return (
    <View style={styles.anchor} pointerEvents="box-none">
      <View style={[styles.dock, shellMetrics]}>
        <BottomTabBar {...props} insets={ZERO_INSETS} style={styles.tabBarTransparent} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    width: '100%',
    overflow: 'visible',
    backgroundColor: colors.background,
  },
  dock: {
    backgroundColor: colors.cardElevated,
    borderTopLeftRadius: TAB_BAR_DOCK.cornerRadius,
    borderTopRightRadius: TAB_BAR_DOCK.cornerRadius,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.cardBorder,
    ...Platform.select({
      ios: {
        borderCurve: 'continuous',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.14,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
      default: {},
    }),
  },
  tabBarTransparent: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderTopColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },
});
