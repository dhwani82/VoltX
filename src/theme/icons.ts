/**
 * Single scale for Ionicons across dashboard + controls.
 * Keeps hierarchy: metadata < row < chip < tile < emphasis.
 */
export const iconSizes = {
  /** Eyebrows, inline meta next to text */
  micro: 14,
  /** Pills, dense rows */
  pill: 15,
  /** Section labels beside title */
  section: 16,
  /** Insight / quick chip wells */
  well: 20,
  /** Control tiles, quick action glyphs */
  tile: 22,
  /** Hero metrics emphasis */
  emphasis: 24,
  /** Bottom tab bar (single size for active + inactive alignment) */
  tab: 24,
} as const;

export type IconSizeToken = keyof typeof iconSizes;
