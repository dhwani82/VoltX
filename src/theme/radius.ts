export const radius = {
  xs: 8,
  sm: 11,
  md: 14,
  lg: 16,
  xl: 20,
  xxl: 26,
  pill: 999,
} as const;

export type RadiusToken = keyof typeof radius;
