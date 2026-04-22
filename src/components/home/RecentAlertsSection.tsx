import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../AppText';
import { PremiumCard } from '../PremiumCard';
import { KickerRow } from '../ui/KickerRow';
import type { VehicleAlert, VehicleAlertSeverity } from '../../types/vehicleState';
import { colors, hairlineBorder, iconSizes, layout, radius, spacing } from '../../theme';
import { formatAlertTimestamp } from '../../utils/time';

type Props = {
  alerts: VehicleAlert[];
};

function iconForSeverity(severity: VehicleAlertSeverity): keyof typeof Ionicons.glyphMap {
  switch (severity) {
    case 'critical':
      return 'warning-outline';
    case 'warning':
      return 'alert-circle-outline';
    case 'success':
      return 'checkmark-circle-outline';
    case 'info':
      return 'information-circle-outline';
    default:
      return 'ellipse-outline';
  }
}

function iconColor(severity: VehicleAlertSeverity): string {
  switch (severity) {
    case 'critical':
      return colors.danger;
    case 'warning':
      return colors.warning;
    case 'success':
      return colors.success;
    case 'info':
      return colors.textSecondary;
    default:
      return colors.textMuted;
  }
}

function alertBody(a: VehicleAlert): string {
  return a.message ?? a.detail ?? '';
}

export function RecentAlertsSection({ alerts }: Props) {
  return (
    <View style={styles.section}>
      <KickerRow icon="notifications-outline" style={styles.sectionHeading}>
        <AppText variant="label" style={styles.sectionTitle}>
          Recent alerts
        </AppText>
      </KickerRow>
      <PremiumCard variant="solid" padded={false} style={styles.listCard}>
        {alerts.length === 0 ? (
          <View style={styles.empty}>
            <AppText variant="meta" color={colors.textMuted} style={styles.emptyText}>
              No alerts yet — we will surface charging, security, and comfort notices here.
            </AppText>
          </View>
        ) : (
          alerts.map((item, index) => (
            <View
              key={item.id}
              style={[styles.row, index < alerts.length - 1 && styles.rowBorder]}
            >
              <View style={styles.iconWrap}>
                <Ionicons
                  name={iconForSeverity(item.severity)}
                  size={iconSizes.well}
                  color={iconColor(item.severity)}
                />
              </View>
              <View style={styles.copy}>
                <AppText variant="body" style={styles.title}>
                  {item.title}
                </AppText>
                {alertBody(item) ? (
                  <AppText variant="meta" color={colors.textMuted} style={styles.sub}>
                    {alertBody(item)}
                  </AppText>
                ) : null}
                <AppText variant="meta" color={colors.textMuted} style={styles.time}>
                  {formatAlertTimestamp(item.ts)}
                </AppText>
              </View>
            </View>
          ))
        )}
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
  empty: {
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: 20,
    letterSpacing: 0.04,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  time: {
    marginTop: spacing.xxs,
    fontSize: 11,
    letterSpacing: 0.06,
    opacity: 0.9,
  },
});
