import { PropsWithChildren } from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';

import { colors, hairlineBorder, layout, mergeStyles, radius, shadows, spacing } from '../theme';

export type PremiumCardVariant = 'solid' | 'glass' | 'elevated';

type Props = PropsWithChildren<
  ViewProps & {
    variant?: PremiumCardVariant;
    padded?: boolean;
  }
>;

export function PremiumCard({
  children,
  style,
  variant = 'solid',
  padded = true,
  ...rest
}: Props) {
  return (
    <View
      style={mergeStyles(
        styles.base,
        padded && styles.paddedComfort,
        variant === 'solid' && styles.solid,
        variant === 'glass' && styles.glass,
        variant === 'elevated' && styles.elevated,
        style,
      )}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  paddedComfort: {
    padding: layout.cardPaddingComfort,
  },
  solid: {
    backgroundColor: colors.card,
    ...hairlineBorder(colors.cardBorder),
    ...shadows.soft,
  },
  glass: {
    backgroundColor: 'rgba(16, 19, 24, 0.62)',
    ...hairlineBorder(colors.cardBorder),
    ...shadows.soft,
  },
  elevated: {
    backgroundColor: colors.cardElevated,
    ...hairlineBorder(colors.cardBorder),
    ...shadows.elevated,
  },
});
