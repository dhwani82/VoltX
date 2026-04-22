import { layout, spacing } from '../theme';
import { radius } from '../theme/radius';

/**
 * Docked bottom tab shell — dimensions stay in sync with `MainTabBar` and `useTabBarInset`.
 * Row height is applied via `tabBarStyle.height` (default UIKit bar is 49pt).
 */
export const TAB_BAR_DOCK = {
  horizontalGutter: layout.screenPaddingX,
  /** Tighter than `spacing.sm` — dock reads a bit shorter without crowding touch targets */
  paddingTop: spacing.xs,
  innerBottomPad: spacing.xxs,
  /** Passed through `tabBarStyle.height` so it matches `BottomTabBar` / scroll inset math */
  navRowHeight: 47,
  scrollClearance: spacing.lg,
  cornerRadius: radius.xl,
} as const;

export function tabBarOuterHeight(bottomInset: number): number {
  return (
    TAB_BAR_DOCK.paddingTop +
    TAB_BAR_DOCK.navRowHeight +
    bottomInset +
    TAB_BAR_DOCK.innerBottomPad
  );
}

/** Total bottom padding for scroll views so content clears the dock + breathing room */
export function tabBarScrollBottomInset(bottomInset: number): number {
  return tabBarOuterHeight(bottomInset) + TAB_BAR_DOCK.scrollClearance;
}
