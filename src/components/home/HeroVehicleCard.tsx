import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../AppText';
import { PremiumCard } from '../PremiumCard';
import { StatusPill } from '../StatusPill';
import type { StatusPillTone } from '../StatusPill';
import { AnimatedLiveText } from '../ui/AnimatedLiveText';
import { KickerRow } from '../ui/KickerRow';
import type { VehicleDriveStatus } from '../../types';
import { colors, flex, iconSizes, layout, radius, spacing } from '../../theme';

import { VehicleSilhouette } from './VehicleSilhouette';

type Props = {
  batteryPercent: number;
  estimatedRangeKm: number;
  locked: boolean;
  driveStatus: VehicleDriveStatus;
};

function driveStatusLabel(status: VehicleDriveStatus): string {
  switch (status) {
    case 'parked':
      return 'Parked';
    case 'charging':
      return 'Charging';
    case 'ready':
      return 'Ready';
    case 'driving':
      return 'In motion';
    default:
      return 'Parked';
  }
}

function driveStatusTone(status: VehicleDriveStatus): StatusPillTone {
  switch (status) {
    case 'charging':
      return 'active';
    case 'ready':
      return 'success';
    case 'driving':
      return 'neutral';
    default:
      return 'neutral';
  }
}

function driveStatusIcon(status: VehicleDriveStatus): keyof typeof Ionicons.glyphMap {
  switch (status) {
    case 'charging':
      return 'flash-outline';
    case 'ready':
      return 'checkmark-circle-outline';
    case 'driving':
      return 'speedometer-outline';
    default:
      return 'car-outline';
  }
}

function HeroVehicleCardInner({ batteryPercent, estimatedRangeKm, locked, driveStatus }: Props) {
  return (
    <PremiumCard variant="elevated" padded={false} style={styles.card}>
      <View style={styles.inner}>
        <View style={[flex.row, styles.topRow]}>
          <StatusPill
            tone={driveStatusTone(driveStatus)}
            label={driveStatusLabel(driveStatus)}
            icon={driveStatusIcon(driveStatus)}
          />
          <StatusPill
            tone={locked ? 'success' : 'warning'}
            label={locked ? 'Locked' : 'Unlocked'}
            icon={locked ? 'lock-closed-outline' : 'lock-open-outline'}
          />
        </View>

        <View style={styles.metrics}>
          <View>
            <KickerRow icon="battery-half-outline" iconSize={iconSizes.micro} gap={6} style={styles.metricLabelRow}>
              <AppText variant="label" style={styles.metricLabel}>
                State of charge
              </AppText>
            </KickerRow>
            <AnimatedLiveText
              value={batteryPercent}
              mode="percent"
              variant="hero"
              style={styles.socValue}
            />
          </View>
          <View style={styles.rangeBlock}>
            <KickerRow icon="navigate-outline" iconSize={iconSizes.micro} gap={6} style={styles.metricLabelRow}>
              <AppText variant="label" style={styles.metricLabel}>
                Est. range
              </AppText>
            </KickerRow>
            <AnimatedLiveText
              value={estimatedRangeKm}
              mode="rangeKm"
              variant="section"
              style={styles.rangeValue}
            />
          </View>
        </View>

        <View style={styles.silhouetteSlot}>
          <VehicleSilhouette />
        </View>
      </View>
    </PremiumCard>
  );
}

export const HeroVehicleCard = memo(HeroVehicleCardInner);

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xxl,
    overflow: 'hidden',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  inner: {
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    minHeight: 264,
  },
  topRow: {
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
    marginBottom: spacing.xxl,
  },
  metrics: {
    gap: spacing.xxl,
  },
  metricLabelRow: {
    marginBottom: spacing.sm,
  },
  metricLabel: {
    color: colors.textMuted,
  },
  socValue: {
    letterSpacing: -1.2,
  },
  rangeBlock: {
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.cardBorderMuted,
  },
  rangeValue: {
    letterSpacing: -0.35,
    marginTop: spacing.xs,
  },
  silhouetteSlot: {
    marginTop: spacing.lg,
  },
});
