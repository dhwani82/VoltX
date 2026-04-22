import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../AppText';
import { KickerRow } from './KickerRow';
import { colors, iconSizes, spacing } from '../../theme';
import type { IonGlyph } from '../../utils/controlIcons';

type Props = {
  icon: IonGlyph;
  label: string;
  value: string | ReactNode;
};

/** Single column in a 3-up metrics row (charging card, etc.). */
export function StatMetric({ icon, label, value }: Props) {
  return (
    <View style={styles.stat}>
      <KickerRow icon={icon} iconSize={iconSizes.micro} iconColor={colors.textMuted} gap={5}>
        <AppText variant="meta" color={colors.textMuted} style={styles.statLabel} numberOfLines={1}>
          {label}
        </AppText>
      </KickerRow>
      {typeof value === 'string' ? (
        <AppText variant="section" style={styles.statValue} numberOfLines={1}>
          {value}
        </AppText>
      ) : (
        <View style={styles.statValueWrap}>{value}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stat: {
    flex: 1,
    gap: spacing.sm,
    minWidth: 0,
  },
  statLabel: {
    flexShrink: 1,
    letterSpacing: 0.06,
  },
  statValue: {
    letterSpacing: -0.32,
  },
  statValueWrap: {
    minHeight: 22,
    justifyContent: 'center',
  },
});
