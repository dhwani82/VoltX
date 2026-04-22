export { colors, type ColorToken } from './colors';
export { spacing, type SpacingToken } from './spacing';
export { radius, type RadiusToken } from './radius';
export { typography, type TypographyVariant } from './typography';
export { shadows, type ShadowToken } from './shadows';
export { layout, flex } from './layout';
export { mergeStyles, hairlineBorder, hairlineVerticalDivider } from './helpers';
export { iconSizes, type IconSizeToken } from './icons';
export { summonTheme } from './summon';

import { colors } from './colors';
import { flex, layout } from './layout';
import { radius } from './radius';
import { shadows } from './shadows';
import { spacing } from './spacing';
import { iconSizes } from './icons';
import { typography } from './typography';

/** Single import: `import { theme } from '../theme'` */
export const theme = {
  colors,
  spacing,
  radius,
  typography,
  shadows,
  layout,
  flex,
  iconSizes,
} as const;
