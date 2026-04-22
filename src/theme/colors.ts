/**
 * VoltX — restrained contrast, depth through value steps not decoration.
 * Reserve `accent` for live / selected / primary interactive emphasis only.
 */
export const colors = {
  background: '#020203',
  backgroundSecondary: '#090A0D',
  surface: '#0D0F13',
  card: '#101318',
  cardElevated: '#141920',
  cardBorder: 'rgba(255, 255, 255, 0.072)',
  cardBorderMuted: 'rgba(255, 255, 255, 0.038)',
  textPrimary: '#F2F3F5',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',
  accent: '#5E9EFF',
  accentPressed: '#82B2FF',
  accentMuted: 'rgba(94, 158, 255, 0.1)',
  accentActiveFill: 'rgba(94, 158, 255, 0.16)',
  ctaFill: '#E8EAED',
  ctaFillPressed: '#D4D7DC',
  ctaLabel: '#090A0C',
  success: '#4ADE80',
  successMuted: 'rgba(74, 222, 128, 0.12)',
  warning: '#F5C15C',
  warningMuted: 'rgba(245, 193, 92, 0.14)',
  danger: '#F08080',
  dangerMuted: 'rgba(240, 128, 128, 0.12)',
  overlay: 'rgba(0, 0, 0, 0.58)',
  scrim: 'rgba(2, 2, 3, 0.88)',
} as const;

export type ColorToken = keyof typeof colors;
