import { Platform, ViewStyle } from 'react-native';

function cardShadow(
  opacity: number,
  radius: number,
  offsetY: number,
  elevation: number,
): ViewStyle {
  return {
    shadowColor: '#000000',
    shadowOpacity: opacity,
    shadowRadius: radius,
    shadowOffset: { width: 0, height: offsetY },
    elevation: Platform.OS === 'android' ? elevation : 0,
  };
}

export const shadows = {
  card: cardShadow(0.22, 16, 8, 10),
  soft: cardShadow(0.14, 10, 4, 6),
  elevated: cardShadow(0.28, 22, 12, 14),
  float: cardShadow(0.32, 20, 12, 16),
} as const;

export type ShadowToken = keyof typeof shadows;
