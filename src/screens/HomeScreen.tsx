import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import {
  AppText,
  ChargingSummaryCard,
  FeedbackBanner,
  HeroVehicleCard,
  HomeDashboardHeader,
  KickerRow,
  QuickActionsRow,
  RecentAlertsSection,
  ScreenContainer,
} from '../components';
import { useHomeDashboard } from '../hooks/useHomeDashboard';
import { useTabBarInset } from '../hooks/useTabBarInset';
import { EnterSection } from '../motion';
import { colors, hairlineBorder, iconSizes, layout, radius, spacing } from '../theme';

export function HomeScreen() {
  const bottomInset = useTabBarInset();
  const { width: windowWidth } = useWindowDimensions();
  const navigation = useNavigation();
  const {
    data,
    vehicle,
    actions,
    anyBusy,
    toast,
    command,
    chargingSession,
    driveStatus,
    powerKw,
    rangeKm,
    sessionCost,
    nextScheduleLabel,
    linkOffline,
    onQuickAction,
  } = useHomeDashboard();

  const contentMaxWidth = Math.min(
    layout.maxContentWidth,
    windowWidth - layout.screenPaddingX * 2,
  );

  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingBottom: bottomInset,
            width: '100%',
            maxWidth: contentMaxWidth,
            alignSelf: 'center',
          },
        ]}
      >
        <EnterSection delayMs={0}>
          <HomeDashboardHeader
            driverFirstName={data.driverFirstName}
            vehicleModelName={vehicle.vehicleName}
            connection={vehicle.connectionStatus}
            avatarInitials={data.avatarInitials}
          />
        </EnterSection>

        <FeedbackBanner
          toast={toast}
          commandStatus={command.status}
          commandMessage={command.message}
        />

        <EnterSection delayMs={55}>
          <HeroVehicleCard
            batteryPercent={vehicle.batteryPercent}
            estimatedRangeKm={rangeKm}
            locked={vehicle.isLocked}
            driveStatus={driveStatus}
          />
        </EnterSection>

        <EnterSection delayMs={115}>
          <View style={styles.block}>
            <KickerRow icon="apps-outline" style={styles.blockHeading}>
              <AppText variant="label" style={styles.blockLabel}>
                Quick actions
              </AppText>
            </KickerRow>
            <QuickActionsRow onAction={onQuickAction} disabled={anyBusy} />
          </View>
        </EnterSection>

        <EnterSection delayMs={145}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Summon vehicle"
            disabled={linkOffline || anyBusy}
            onPress={() => navigation.getParent()?.navigate('Summon')}
            style={({ pressed }) => [
              styles.summonCta,
              (linkOffline || anyBusy) && styles.summonCtaDisabled,
              pressed && !linkOffline && !anyBusy && styles.summonCtaPressed,
            ]}
          >
            <View style={styles.summonIconWrap}>
              <Ionicons name="navigate-circle-outline" size={iconSizes.tile} color={colors.accent} />
            </View>
            <View style={styles.summonCopy}>
              <AppText variant="label" style={styles.summonTitle}>
                Summon vehicle
              </AppText>
              <AppText variant="meta" color={colors.textMuted} style={styles.summonSub}>
                Autonomous drive to your location · preview
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </Pressable>
        </EnterSection>

        <EnterSection delayMs={175}>
          <View style={styles.block}>
            <ChargingSummaryCard
              state={chargingSession}
              batteryPercent={vehicle.batteryPercent}
              targetLimitPercent={vehicle.chargeLimit}
              timeToFullMinutes={vehicle.timeToFull}
              powerKw={powerKw}
              estimatedCostUsd={sessionCost}
              nextScheduleLabel={nextScheduleLabel}
              onStartCharging={() => void actions.startCharging()}
              onStopCharging={() => void actions.stopCharging()}
              onSetChargeLimit={(p) => void actions.setChargeLimit(p)}
              chargingControlDisabled={linkOffline || anyBusy}
            />
          </View>
        </EnterSection>

        <EnterSection delayMs={235}>
          <RecentAlertsSection alerts={vehicle.recentAlerts} />
        </EnterSection>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingTop: spacing.lg,
    gap: layout.sectionGapY,
    width: '100%',
  },
  block: {
    gap: spacing.lg,
    width: '100%',
  },
  blockHeading: {
    paddingHorizontal: spacing.xxs,
  },
  blockLabel: {
    color: colors.textMuted,
  },
  summonCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.xxl,
    backgroundColor: colors.card,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
    ...hairlineBorder(colors.cardBorder),
  },
  summonCtaDisabled: {
    opacity: 0.42,
  },
  summonCtaPressed: {
    opacity: 0.9,
  },
  summonIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentMuted,
    ...hairlineBorder('rgba(94, 158, 255, 0.22)'),
  },
  summonCopy: {
    flex: 1,
    gap: spacing.xxs,
    minWidth: 0,
  },
  summonTitle: {
    color: colors.textPrimary,
    letterSpacing: 0.08,
  },
  summonSub: {
    lineHeight: 18,
    letterSpacing: 0.04,
  },
});
