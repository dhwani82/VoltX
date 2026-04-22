import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { colors, flex, spacing } from '../theme';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  dense?: boolean;
};

export function SectionHeader({ eyebrow, title, subtitle, right, dense }: Props) {
  return (
    <View style={[styles.row, dense && styles.dense]}>
      <View style={flex.flex1}>
        {eyebrow ? (
          <AppText variant="eyebrow" color={colors.textMuted} style={styles.eyebrow}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="section" style={eyebrow ? styles.titleOffset : undefined}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="subtitle" style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  dense: {
    marginBottom: spacing.xs,
  },
  eyebrow: {
    marginBottom: spacing.xs,
  },
  titleOffset: {
    marginTop: spacing.xxs,
  },
  subtitle: {
    marginTop: spacing.md,
    maxWidth: 340,
    lineHeight: 22,
  },
  right: {
    marginLeft: spacing.md,
    alignSelf: 'center',
  },
});
