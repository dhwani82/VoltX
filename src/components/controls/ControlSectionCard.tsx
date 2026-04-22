import { Ionicons } from '@expo/vector-icons';
import { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../AppText';
import { PremiumCard } from '../PremiumCard';
import { KickerRow } from '../ui/KickerRow';
import { colors, iconSizes, layout, radius, spacing } from '../../theme';

type Glyph = keyof typeof Ionicons.glyphMap;

type Props = PropsWithChildren<{
  eyebrow: string;
  title: string;
  hint?: string;
  sectionIcon?: Glyph;
}>;

export function ControlSectionCard({ eyebrow, title, hint, sectionIcon, children }: Props) {
  return (
    <PremiumCard variant="solid" padded={false} style={styles.card}>
      <View style={styles.header}>
        {sectionIcon ? (
          <KickerRow icon={sectionIcon} iconSize={iconSizes.pill} gap={6}>
            <AppText variant="label" style={styles.eyebrow}>
              {eyebrow}
            </AppText>
          </KickerRow>
        ) : (
          <AppText variant="label" style={styles.eyebrow}>
            {eyebrow}
          </AppText>
        )}
        <AppText variant="cardTitle" style={styles.title}>
          {title}
        </AppText>
        {hint ? (
          <AppText variant="meta" color={colors.textMuted} style={styles.hint}>
            {hint}
          </AppText>
        ) : null}
      </View>
      <View style={styles.body}>{children}</View>
    </PremiumCard>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.cardBorderMuted,
    gap: spacing.xs,
  },
  eyebrow: {
    color: colors.textMuted,
    letterSpacing: 0.42,
  },
  title: {
    marginTop: 2,
    letterSpacing: -0.24,
  },
  hint: {
    marginTop: spacing.sm,
    lineHeight: 18,
    letterSpacing: 0.04,
  },
  body: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
});
