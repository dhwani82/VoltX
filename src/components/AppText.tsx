import { PropsWithChildren } from 'react';
import { Text, TextProps } from 'react-native';

import { typography, type TypographyVariant } from '../theme';

type Props = PropsWithChildren<
  TextProps & {
    variant?: TypographyVariant;
    color?: string;
  }
>;

export function AppText({
  variant = 'body',
  color,
  style,
  children,
  ...rest
}: Props) {
  return (
    <Text style={[typography[variant], color ? { color } : null, style]} {...rest}>
      {children}
    </Text>
  );
}
