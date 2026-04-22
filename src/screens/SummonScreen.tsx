import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getSummonHeaderPill } from '../components/summon/summonPresentation';
import { SummonMapView } from '../components/summon/SummonMapView';
import { AppText } from '../components/AppText';
import { PrimaryButton } from '../components/PrimaryButton';
import { StatusPill } from '../components/StatusPill';
import { useSummonArrivalHaptic } from '../hooks/useSummonArrivalHaptic';
import type { RootStackParamList } from '../navigation/rootTypes';
import {
  formatSummonEtaPrimaryLine,
  getSummonEtaVisualKind,
  getSummonFlowHeadline,
  getSummonStatusLabel,
  getSummonStatusSubtitle,
} from '../simulation/summonSimulation';
import { useSummonStore } from '../store/summonStore';
import { useVehicle } from '../store/vehicleStateHooks';
import { colors, hairlineBorder, layout, radius, spacing } from '../theme';
import { summonTheme } from '../theme/summon';

const STATE_FADE_MS = 360;

export function SummonScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width: winW, height: winH } = useWindowDimensions();
  const vehicle = useVehicle();

  const summonStatus = useSummonStore((s) => s.summonStatus);
  const vehiclePosition = useSummonStore((s) => s.vehiclePosition);
  const userPosition = useSummonStore((s) => s.userPosition);
  const etaSeconds = useSummonStore((s) => s.etaSeconds);
  const hasTriggeredArrivalHaptic = useSummonStore((s) => s.hasTriggeredArrivalHaptic);
  const startSummon = useSummonStore((s) => s.startSummon);
  const completeSummon = useSummonStore((s) => s.completeSummon);
  const endSummon = useSummonStore((s) => s.endSummon);

  useSummonArrivalHaptic(summonStatus, etaSeconds, hasTriggeredArrivalHaptic);

  const mapWidth = Math.min(layout.maxContentWidth, winW - layout.screenPaddingX * 2);
  const mapHeight = Math.min(480, Math.max(300, winH * 0.42));

  const pill = getSummonHeaderPill(summonStatus);
  const flowHeadline = getSummonFlowHeadline(summonStatus);
  const etaPrimary = formatSummonEtaPrimaryLine(summonStatus, etaSeconds);
  const etaKind = getSummonEtaVisualKind(summonStatus, etaSeconds);
  const subtitle = getSummonStatusSubtitle(summonStatus);
  const isIdle = summonStatus === 'idle';
  const arrived = summonStatus === 'arrived';
  const inFlight = !isIdle && !arrived;
  const isRequesting = summonStatus === 'requesting';

  const handleBack = useCallback(() => {
    if (summonStatus !== 'idle') {
      endSummon();
    }
    navigation.goBack();
  }, [summonStatus, endSummon, navigation]);

  const handleDone = useCallback(() => {
    completeSummon();
    navigation.goBack();
  }, [completeSummon, navigation]);

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#020203', '#0a0c12', '#06070a']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.safe, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={handleBack}
            hitSlop={layout.hitSlop}
            style={({ pressed }) => [styles.backBtn, pressed && styles.backPressed]}
          >
            <Ionicons name="chevron-back" size={26} color={colors.textPrimary} />
          </Pressable>
        </View>

        <View style={styles.headerBlock}>
          <AppText variant="eyebrow" style={styles.eyebrow}>
            Navigation
          </AppText>
          <AppText variant="section" style={styles.title}>
            Summon Vehicle
          </AppText>
          <AppText variant="meta" color={colors.textMuted} style={styles.vehicleName} numberOfLines={1}>
            {vehicle.vehicleName}
          </AppText>
          <View style={styles.badgeWrap}>
            <Animated.View key={summonStatus} entering={FadeIn.duration(240)}>
              <StatusPill
                tone={pill.tone}
                label={getSummonStatusLabel(summonStatus) || 'Ready'}
                icon={pill.icon}
              />
            </Animated.View>
          </View>
        </View>

        <Animated.View entering={FadeIn.duration(320)} style={styles.mapFocus}>
          <View style={[styles.mapCard, { width: mapWidth }]}>
            <SummonMapView
              mapWidth={mapWidth}
              mapHeight={mapHeight}
              edgeToEdge
              highlightUserPin={arrived}
              summonStatus={summonStatus}
              vehiclePosition={vehiclePosition}
              userPosition={userPosition}
            />
          </View>
        </Animated.View>

        <View style={styles.bottom}>
          <Animated.View
            key={summonStatus}
            entering={FadeIn.duration(STATE_FADE_MS)}
            style={styles.statePanel}
          >
            {isIdle ? (
              <AppText variant="meta" color={colors.textMuted} style={styles.etaHint}>
                Tap below when you’re ready — live ETA appears once your vehicle is en route.
              </AppText>
            ) : isRequesting ? (
              <View style={styles.requestingRow}>
                <ActivityIndicator color={colors.accent} size="small" />
                <AppText variant="section" style={styles.flowHeadline}>
                  {flowHeadline}
                </AppText>
              </View>
            ) : (
              <View style={styles.activeFlow}>
                {flowHeadline ? (
                  <AppText
                    variant={arrived ? 'hero' : 'section'}
                    style={[styles.flowHeadline, arrived && styles.flowHeadlineArrived]}
                  >
                    {flowHeadline}
                  </AppText>
                ) : null}

                {!arrived && etaPrimary && etaKind === 'countdown' ? (
                  <AppText variant="meta" color={colors.textMuted} style={styles.etaMeta}>
                    {etaPrimary}
                  </AppText>
                ) : null}

                {!arrived && etaPrimary && etaKind === 'arriving_now' ? (
                  <View style={styles.arrivingNowWrap}>
                    <View style={styles.arrivingNowBadge}>
                      <AppText variant="eyebrow" style={styles.arrivingNowBadgeText}>
                        Imminent
                      </AppText>
                    </View>
                    <AppText variant="section" style={styles.etaArrivingNow}>
                      {etaPrimary}
                    </AppText>
                  </View>
                ) : null}
              </View>
            )}
          </Animated.View>

          {subtitle ? (
            <AppText variant="body" color={colors.textSecondary} style={styles.statusLine}>
              {subtitle}
            </AppText>
          ) : (
            <View style={styles.statusLineSpacer} />
          )}

          <View style={styles.cta}>
            {isIdle ? (
              <PrimaryButton
                label="Summon Vehicle"
                onPress={() => startSummon()}
                style={summonTheme.primaryCta}
              />
            ) : null}
            {inFlight ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel summon"
                onPress={() => endSummon()}
                style={({ pressed }) => [styles.cancelBtn, pressed && styles.cancelPressed]}
              >
                <AppText variant="label" color={colors.textMuted}>
                  Cancel summon
                </AppText>
              </Pressable>
            ) : null}
            {arrived ? (
              <PrimaryButton label="Done" onPress={handleDone} style={summonTheme.primaryCta} />
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safe: {
    flex: 1,
    paddingHorizontal: layout.screenPaddingX,
  },
  topBar: {
    marginBottom: spacing.xs,
  },
  backBtn: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
    paddingRight: spacing.md,
  },
  backPressed: {
    opacity: 0.75,
  },
  eyebrow: {
    marginBottom: spacing.sm,
    paddingLeft: 1,
    opacity: 0.92,
  },
  headerBlock: {
    marginBottom: spacing.xl,
  },
  title: {
    marginBottom: spacing.xs,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.58,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  vehicleName: {
    marginTop: spacing.xxs,
    marginBottom: spacing.md,
    letterSpacing: 0.02,
  },
  badgeWrap: {
    alignSelf: 'flex-start',
    marginTop: spacing.xxs,
  },
  mapFocus: {
    flex: 1,
    minHeight: 312,
    justifyContent: 'center',
    paddingVertical: spacing.sm,
  },
  mapCard: {
    alignSelf: 'center',
    borderRadius: radius.xxl,
    overflow: 'hidden',
    ...summonTheme.mapCardShadow,
    ...hairlineBorder(summonTheme.mapCardBorder),
  },
  bottom: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  statePanel: {
    minHeight: 76,
    justifyContent: 'center',
  },
  activeFlow: {
    gap: spacing.md,
  },
  flowHeadline: {
    letterSpacing: -0.42,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  flowHeadlineArrived: {
    letterSpacing: -0.55,
    color: colors.success,
  },
  requestingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxs,
  },
  etaMeta: {
    marginTop: spacing.xxs,
    letterSpacing: 0.06,
    opacity: 0.95,
  },
  arrivingNowWrap: {
    gap: spacing.sm,
    marginTop: spacing.xxs,
  },
  arrivingNowBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.lg,
    backgroundColor: colors.accentMuted,
    ...hairlineBorder('rgba(94, 158, 255, 0.22)'),
  },
  arrivingNowBadgeText: {
    color: colors.accent,
    letterSpacing: 1.2,
  },
  etaArrivingNow: {
    letterSpacing: -0.35,
    color: colors.accentPressed,
  },
  etaHint: {
    letterSpacing: 0.05,
    lineHeight: 21,
    opacity: 0.92,
  },
  statusLine: {
    marginBottom: 0,
    lineHeight: 22,
  },
  statusLineSpacer: {
    height: 6,
  },
  cta: {
    marginTop: spacing.xs,
    gap: spacing.md,
  },
  cancelBtn: {
    alignSelf: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.lg,
  },
  cancelPressed: {
    opacity: 0.75,
  },
});
