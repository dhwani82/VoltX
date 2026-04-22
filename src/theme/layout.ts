import { ViewStyle } from 'react-native';

import { spacing } from './spacing';

export const layout = {
  /** Horizontal inset for scrollable content rails */
  screenPaddingX: spacing.xl,
  /** Space between major stacked regions */
  sectionGapY: spacing.xxxl,
  /** Within a section, between related groups */
  stackGap: spacing.xl,
  /** Between sibling cards in a list */
  cardStackGap: spacing.lg,
  gridGap: spacing.md,
  hitSlop: { top: 12, bottom: 12, left: 12, right: 12 } as const,
  maxContentWidth: 520,
  /** Standard interior padding for large cards (hero, forms) */
  cardPaddingComfort: spacing.xl,
} as const;

export const flex = {
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  } satisfies ViewStyle,
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  } satisfies ViewStyle,
  col: {
    flexDirection: 'column',
  } satisfies ViewStyle,
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  } satisfies ViewStyle,
  flex1: { flex: 1 } satisfies ViewStyle,
} as const;
