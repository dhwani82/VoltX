/** 4px grid — one rhythm system app-wide */
export const spacing = {
  micro: 2,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  /** Major section breaks (screen vertical rhythm) */
  section: 44,
  hero: 56,
} as const;

export type SpacingToken = keyof typeof spacing;
