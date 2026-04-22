import { Ionicons } from '@expo/vector-icons';
import { memo, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '../AppText';
import { PremiumCard } from '../PremiumCard';
import { StatusPill } from '../StatusPill';
import { AnimatedLiveText } from '../ui/AnimatedLiveText';
import { KickerRow } from '../ui/KickerRow';
import { StatMetric } from '../ui/StatMetric';
import type { ChargingSessionState } from '../../types';
import { motion } from '../../motion';
import { colors, hairlineBorder, iconSizes, layout, radius, spacing } from '../../theme';
import { formatEnergyCostUsd } from '../../simulation/chargingMetrics';
import { formatPercent } from '../../utils/format';
import { formatMinutesShort } from '../../utils/time';

const DEFAULT_LIMITS = [80, 90, 100] as const;

type Props = {
  state: ChargingSessionState;
  batteryPercent: number;
  targetLimitPercent: number;
  timeToFullMinutes: number | null;
  powerKw: number | null;
  estimatedCostUsd: number;
  nextScheduleLabel: string;
  limitOptions?: readonly number[];
  onStartCharging?: () => void;
  onStopCharging?: () => void;
  onSetChargeLimit?: (limitPercent: number) => void;
  chargingControlDisabled?: boolean;
};

function stateLabel(state: ChargingSessionState): string {
  switch (state) {
    case 'charging':
      return 'Charging';
    case 'plugged':
      return 'Plugged in';
    case 'complete':
      return 'Complete';
    default:
      return 'Idle';
  }
}

function livePillIcon(state: ChargingSessionState): keyof typeof Ionicons.glyphMap | undefined {
  switch (state) {
    case 'charging':
      return 'pulse-outline';
    case 'complete':
      return 'checkmark-done-outline';
    case 'plugged':
      return 'power-outline';
    default:
      return 'pause-circle-outline';
  }
}

function ChargingSummaryCardInner({
  state,
  batteryPercent,
  targetLimitPercent,
  timeToFullMinutes,
  powerKw,
  estimatedCostUsd,
  nextScheduleLabel,
  limitOptions = DEFAULT_LIMITS,
  onStartCharging,
  onStopCharging,
  onSetChargeLimit,
  chargingControlDisabled,
}: Props) {
  const isActive = state === 'charging' || state === 'plugged';
  const progress = Math.min(100, (batteryPercent / Math.max(targetLimitPercent, 1)) * 100);
  const fillColor = state === 'charging' ? colors.accent : colors.textMuted;

  const fillWidth = useSharedValue(progress);
  const titleSettle = useSharedValue(1);
  const firstTitle = useRef(true);

  useEffect(() => {
    fillWidth.value = withTiming(progress, {
      duration: motion.live.barMs,
      easing: motion.easeOut,
    });
  }, [progress, fillWidth]);

  useEffect(() => {
    if (firstTitle.current) {
      firstTitle.current = false;
      return;
    }
    titleSettle.value = withSequence(
      withTiming(0.88, { duration: 95, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) }),
    );
  }, [state, titleSettle]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${fillWidth.value}%`,
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: 0.82 + 0.18 * titleSettle.value,
    transform: [{ scale: 0.985 + 0.015 * titleSettle.value }],
  }));

  const pillTone = state === 'charging' ? 'active' : state === 'complete' ? 'success' : 'neutral';
  const pillLabel =
    state === 'charging' ? 'Charging' : state === 'complete' ? 'Complete' : state === 'plugged' ? 'Plugged' : 'Idle';

  const startDisabled =
    !!chargingControlDisabled ||
    state === 'charging' ||
    (state === 'complete' && batteryPercent >= targetLimitPercent - 0.05);

  const stopDisabled =
    !!chargingControlDisabled || (state !== 'charging' && state !== 'complete');

  return (
    <PremiumCard variant="solid" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <KickerRow icon="flash-outline" iconSize={iconSizes.section}>
            <AppText variant="label" style={styles.sectionLabel}>
              Smart charging
            </AppText>
          </KickerRow>
          <Animated.View style={titleStyle}>
            <AppText variant="cardTitle" style={styles.title}>
              {stateLabel(state)}
            </AppText>
          </Animated.View>
        </View>
        <StatusPill tone={pillTone} label={pillLabel} icon={livePillIcon(state)} />
      </View>

      <View style={styles.insightsGrid}>
        <View style={styles.insightsRow}>
          <StatMetric
            icon="time-outline"
            label="Time to full"
            value={
              isActive && timeToFullMinutes != null ? formatMinutesShort(timeToFullMinutes) : '—'
            }
          />
          <StatMetric
            icon="wallet-outline"
            label="Est. cost"
            value={
              estimatedCostUsd > 0 ? (
                <AnimatedLiveText
                  value={estimatedCostUsd}
                  variant="section"
                  style={styles.statValueLive}
                  format={(v) => formatEnergyCostUsd(v)}
                />
              ) : (
                '—'
              )
            }
          />
        </View>
        <View style={styles.insightsRow}>
          <StatMetric
            icon="flash-outline"
            label="Power"
            value={
              powerKw != null && state === 'charging' ? (
                <AnimatedLiveText
                  value={powerKw}
                  mode="kw"
                  variant="section"
                  style={styles.statValueLive}
                />
              ) : (
                '—'
              )
            }
          />
          <StatMetric icon="calendar-outline" label="Next charge" value={nextScheduleLabel} />
        </View>
      </View>

      <View style={styles.track}>
        <View style={styles.trackShell}>
          <View style={styles.trackInner}>
            <Animated.View
              style={[
                styles.fill,
                fillStyle,
                {
                  backgroundColor: fillColor,
                  opacity: state === 'charging' ? 1 : 0.42,
                },
              ]}
            />
          </View>
        </View>
        <View style={styles.captionRow}>
          <AnimatedLiveText
            value={batteryPercent}
            mode="percent"
            variant="meta"
            color={colors.textMuted}
            style={styles.progressCaption}
          />
          <AppText variant="meta" color={colors.textMuted} style={styles.progressCaption}>
            {` of ${formatPercent(targetLimitPercent)} limit`}
          </AppText>
        </View>
      </View>

      {onSetChargeLimit ? (
        <View style={styles.limitBlock}>
          <AppText variant="meta" color={colors.textMuted} style={styles.limitLabel}>
            Charge limit
          </AppText>
          <View style={styles.limitChips}>
            {limitOptions.map((n) => {
              const selected = n === targetLimitPercent;
              return (
                <Pressable
                  key={n}
                  accessibilityRole="button"
                  accessibilityLabel={`Set charge limit ${n} percent`}
                  accessibilityState={{ selected }}
                  disabled={chargingControlDisabled}
                  onPress={() => onSetChargeLimit(n)}
                  style={({ pressed }) => [
                    styles.limitChip,
                    selected && styles.limitChipSelected,
                    pressed && !chargingControlDisabled && styles.limitChipPressed,
                    chargingControlDisabled && styles.limitChipDisabled,
                  ]}
                >
                  <AppText variant="label" style={[styles.limitChipText, selected && styles.limitChipTextOn]}>
                    {n}%
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {onStartCharging && onStopCharging ? (
        <View style={styles.btnRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start charging"
            disabled={startDisabled}
            onPress={onStartCharging}
            style={({ pressed }) => [
              styles.primaryBtn,
              styles.startBtn,
              startDisabled && styles.btnDisabled,
              pressed && !startDisabled && styles.btnPressed,
            ]}
          >
            <Ionicons name="play-outline" size={18} color={colors.textPrimary} />
            <AppText variant="label" style={styles.btnText}>
              Start
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Stop charging"
            disabled={stopDisabled}
            onPress={onStopCharging}
            style={({ pressed }) => [
              styles.primaryBtn,
              styles.stopBtn,
              stopDisabled && styles.btnDisabled,
              pressed && !stopDisabled && styles.btnPressed,
            ]}
          >
            <Ionicons name="stop-outline" size={18} color={colors.textPrimary} />
            <AppText variant="label" style={styles.btnText}>
              Stop
            </AppText>
          </Pressable>
        </View>
      ) : null}
    </PremiumCard>
  );
}

export const ChargingSummaryCard = memo(ChargingSummaryCardInner);

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xxl,
    gap: spacing.lg,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  headerCopy: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  sectionLabel: {
    color: colors.textMuted,
  },
  title: {
    marginTop: 2,
    letterSpacing: -0.24,
  },
  insightsGrid: {
    gap: spacing.md,
    paddingTop: spacing.xxs,
  },
  insightsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.md,
  },
  statValueLive: {
    letterSpacing: -0.32,
  },
  track: {
    gap: spacing.sm,
  },
  trackShell: {
    borderRadius: radius.sm,
    padding: 2,
    backgroundColor: colors.backgroundSecondary,
    ...hairlineBorder(colors.cardBorderMuted),
  },
  trackInner: {
    height: 8,
    borderRadius: radius.xs,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  fill: {
    height: '100%',
    borderRadius: radius.xs,
  },
  captionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'baseline',
    gap: 0,
  },
  progressCaption: {
    textAlign: 'center',
    letterSpacing: 0.04,
  },
  limitBlock: {
    gap: spacing.sm,
  },
  limitLabel: {
    letterSpacing: 0.06,
  },
  limitChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  limitChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.backgroundSecondary,
    ...hairlineBorder(colors.cardBorderMuted),
  },
  limitChipSelected: {
    backgroundColor: colors.card,
    ...hairlineBorder(colors.accent),
  },
  limitChipPressed: {
    opacity: 0.88,
  },
  limitChipDisabled: {
    opacity: 0.4,
  },
  limitChipText: {
    color: colors.textSecondary,
    letterSpacing: 0.04,
  },
  limitChipTextOn: {
    color: colors.textPrimary,
  },
  btnRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    ...hairlineBorder(colors.cardBorder),
  },
  startBtn: {
    backgroundColor: colors.backgroundSecondary,
  },
  stopBtn: {
    backgroundColor: 'rgba(248, 113, 113, 0.12)',
    borderColor: 'rgba(248, 113, 113, 0.35)',
  },
  btnText: {
    letterSpacing: 0.12,
  },
  btnDisabled: {
    opacity: 0.35,
  },
  btnPressed: {
    opacity: 0.85,
  },
});
