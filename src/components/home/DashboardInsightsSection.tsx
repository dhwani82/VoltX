import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../AppText';
import { PremiumCard } from '../PremiumCard';
import { KickerRow } from '../ui/KickerRow';
import type { DashboardInsight, DashboardInsightTone } from '../../types';
import { colors, hairlineBorder, iconSizes, layout, radius, spacing } from '../../theme';

type Props = {
  insights: DashboardInsight[];
};

function iconForTone(tone: DashboardInsightTone): keyof typeof Ionicons.glyphMap {
  switch (tone) {
    case 'warning':
      return 'alert-circle-outline';
    case 'success':
      return 'checkmark-circle-outline';
    case 'charging':
      return 'flash-outline';
    case 'info':
      return 'information-circle-outline';
    default:
      return 'ellipse-outline';
  }
}

function iconColor(tone: DashboardInsightTone): string {
  switch (tone) {
    case 'warning':
      return colors.warning;
    case 'success':
      return colors.success;
    case 'charging':
      return colors.accent;
    case 'info':
      return colors.textSecondary;
    default:
      return colors.textMuted;
  }
}

export function DashboardInsightsSection({ insights }: Props) {
  return (
    <View style={styles.section}>
      <KickerRow icon="analytics-outline" style={styles.sectionHeading}>
        <AppText variant="label" style={styles.sectionTitle}>
          Insights
        </AppText>
      </KickerRow>
      <PremiumCard variant="solid" padded={false} style={styles.listCard}>
        {insights.map((item, index) => (
          <View
            key={item.id}
            style={[styles.row, index < insights.length - 1 && styles.rowBorder]}
          >
            <View style={styles.iconWrap}>
              <Ionicons name={iconForTone(item.tone)} size={iconSizes.well} color={iconColor(item.tone)} />
            </View>
            <View style={styles.copy}>
              <AppText variant="body" style={styles.title}>
                {item.title}
              </AppText>
              {item.subtitle ? (
                <AppText variant="meta" color={colors.textMuted} style={styles.sub}>
                  {item.subtitle}
                </AppText>
              ) : null}
            </View>
          </View>
        ))}
      </PremiumCard>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  sectionHeading: {
    paddingHorizontal: spacing.xxs,
  },
  sectionTitle: {
    color: colors.textMuted,
  },
  listCard: {
    borderRadius: radius.xxl,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.cardBorderMuted,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.backgroundSecondary,
    ...hairlineBorder(colors.cardBorderMuted),
  },
  copy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  title: {
    color: colors.textPrimary,
    fontWeight: '500',
    letterSpacing: -0.12,
  },
  sub: {
    lineHeight: 18,
    letterSpacing: 0.04,
  },
});
