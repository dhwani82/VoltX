import { TextStyle } from 'react-native';

import { colors } from './colors';

export const typography = {
  hero: {
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: -0.9,
    color: colors.textPrimary,
  },
  section: {
    fontSize: 23,
    lineHeight: 29,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: -0.42,
    color: colors.textPrimary,
  },
  cardTitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: -0.22,
    color: colors.textPrimary,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: 0.42,
    color: colors.textMuted,
    textTransform: 'uppercase' as TextStyle['textTransform'],
  },
  meta: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500' as TextStyle['fontWeight'],
    letterSpacing: 0.04,
    color: colors.textMuted,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '400' as TextStyle['fontWeight'],
    letterSpacing: -0.08,
    color: colors.textSecondary,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '400' as TextStyle['fontWeight'],
    letterSpacing: -0.06,
    color: colors.textSecondary,
  },
  eyebrow: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: 1.65,
    color: colors.textMuted,
    textTransform: 'uppercase' as TextStyle['textTransform'],
  },
} as const;

export type TypographyVariant = keyof typeof typography;
