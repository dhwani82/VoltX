import { Ionicons } from '@expo/vector-icons';
import { PropsWithChildren } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, iconSizes } from '../../theme';
import type { IonGlyph } from '../../utils/controlIcons';

type Props = PropsWithChildren<{
  icon: IonGlyph;
  iconSize?: number;
  iconColor?: string;
  gap?: number;
  style?: ViewStyle;
}>;

/** Tight icon + text row for section kickers, meta labels, and list headings. */
export function KickerRow({
  icon,
  iconSize = iconSizes.micro,
  iconColor = colors.textMuted,
  gap = 7,
  style,
  children,
}: Props) {
  return (
    <View style={[styles.row, { gap }, style]}>
      <Ionicons name={icon} size={iconSize} color={iconColor} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
});
