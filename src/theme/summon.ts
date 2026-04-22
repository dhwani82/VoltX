/**
 * Summon feature tokens — keeps map, chrome, and screen spacing aligned.
 */
export const summonTheme = {
  mapCardBorder: 'rgba(94, 158, 255, 0.12)',
  mapCardShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 18 } as const,
    shadowOpacity: 0.36,
    shadowRadius: 26,
    elevation: 10,
  },
  primaryCta: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 } as const,
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 6,
  },
  vehicle: {
    size: 48,
    iconSize: 28,
    glowOpacity: 0.22,
    glowRadius: 22,
    shadowOpacity: 0.55,
    shadowRadius: 14,
  },
  userPin: {
    outer: 52,
    inner: 46,
    iconSize: 20,
    halo: 58,
  },
} as const;
