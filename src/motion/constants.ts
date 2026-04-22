import { Easing } from 'react-native-reanimated';

/** Short UI timings — calm, not snappy. Easing must come from Reanimated when used with `withTiming`. */
export const motion = {
  enterMs: 420,
  enterSlidePx: 11,
  pressInMs: 85,
  pressOutMs: 180,
  spring: { damping: 18, stiffness: 280 },
  easeOut: Easing.out(Easing.cubic),
  easeOutSoft: Easing.out(Easing.quad),
  /** Live telemetry — calm number / bar transitions (avoid snappy jumps). */
  live: {
    numberMs: 520,
    tempMs: 560,
    barMs: 1040,
    badgeFadeMs: 280,
  },
} as const;
