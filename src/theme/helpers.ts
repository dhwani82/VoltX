import {
  ImageStyle,
  StyleProp,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';

import { colors } from './colors';
import { spacing } from './spacing';

type AnyStyle = ViewStyle | TextStyle | ImageStyle;

/** Compose RN `style` arrays without fighting union narrowing */
export function mergeStyles(
  ...styles: Array<StyleProp<AnyStyle> | false | null | undefined>
): StyleProp<AnyStyle>[] {
  return styles.filter((s) => s != null && s !== false) as StyleProp<AnyStyle>[];
}

export function hairlineBorder(color: string): ViewStyle {
  return {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: color,
  };
}

/** Vertical rule between equal columns — hairline, muted, consistent horizontal rhythm */
export function hairlineVerticalDivider(
  color: string = colors.cardBorderMuted,
  horizontalMargin: number = spacing.sm,
): ViewStyle {
  return {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
    backgroundColor: color,
    marginHorizontal: horizontalMargin,
  };
}
