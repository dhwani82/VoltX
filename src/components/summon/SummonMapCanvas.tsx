import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { SUMMON_MOVE_TICK_MS } from '../../simulation/summonSimulation';
import type { SummonPosition, SummonStatus } from '../../types/summon';
import { colors, hairlineBorder, radius, spacing } from '../../theme';
import { summonTheme } from '../../theme/summon';

type Props = {
  mapWidth: number;
  mapHeight?: number;
  edgeToEdge?: boolean;
  highlightUserPin?: boolean;
  summonStatus: SummonStatus;
  vehiclePosition: SummonPosition;
  userPosition: SummonPosition;
};

const V = summonTheme.vehicle;
const U = summonTheme.userPin;
const CAR_OUTER = V.size + 14;
const HALF_OUTER = CAR_OUTER / 2;

const VEHICLE_SEGMENT_MS = SUMMON_MOVE_TICK_MS;
const VEHICLE_SEGMENT_EASING = Easing.linear;

function SummonMapCanvasInner({
  mapWidth,
  mapHeight = 280,
  edgeToEdge = false,
  highlightUserPin = false,
  summonStatus,
  vehiclePosition,
  userPosition,
}: Props) {
  const vx = useSharedValue(vehiclePosition.x);
  const vy = useSharedValue(vehiclePosition.y);
  const pulse = useSharedValue(1);
  const arrivalScale = useSharedValue(1);
  const userGlow = useSharedValue(0);

  const userX = userPosition.x;
  const userY = userPosition.y;

  const headingDeg = useDerivedValue(() => {
    const dx = userX - vx.value;
    const dy = userY - vy.value;
    if (dx * dx + dy * dy < 1e-8) {
      return 0;
    }
    return (Math.atan2(dy, dx) * 180) / Math.PI;
  });

  useEffect(() => {
    const timing = {
      duration: VEHICLE_SEGMENT_MS,
      easing: VEHICLE_SEGMENT_EASING,
    };
    cancelAnimation(vx);
    cancelAnimation(vy);
    vx.value = withTiming(vehiclePosition.x, timing);
    vy.value = withTiming(vehiclePosition.y, timing);
  }, [vehiclePosition.x, vehiclePosition.y]);

  useEffect(() => {
    if (summonStatus === 'summoning' || summonStatus === 'approaching') {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 420, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: 420, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        true,
      );
    } else {
      pulse.value = withTiming(1, { duration: 200 });
    }
  }, [summonStatus, pulse]);

  useEffect(() => {
    if (summonStatus === 'arrived') {
      arrivalScale.value = withSequence(
        withTiming(1.1, { duration: 240, easing: Easing.out(Easing.cubic) }),
        withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }),
      );
    } else {
      cancelAnimation(arrivalScale);
      arrivalScale.value = 1;
    }
  }, [summonStatus, arrivalScale]);

  useEffect(() => {
    if (highlightUserPin) {
      userGlow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.35, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        true,
      );
    } else {
      cancelAnimation(userGlow);
      userGlow.value = withTiming(0, { duration: 220 });
    }
  }, [highlightUserPin, userGlow]);

  const userGlowStyle = useAnimatedStyle(() => ({
    opacity: userGlow.value * 0.85,
    transform: [{ scale: 0.92 + userGlow.value * 0.14 }],
  }));

  const carStyle = useAnimatedStyle(() => ({
    left: `${vx.value}%`,
    top: `${vy.value}%`,
    marginLeft: -HALF_OUTER,
    marginTop: -HALF_OUTER,
    transform: [
      { scale: pulse.value * arrivalScale.value },
      { rotate: `${headingDeg.value}deg` },
    ],
  }));

  const userAnchorOffset = U.outer / 2;

  return (
    <View
      style={[
        styles.mapFrame,
        edgeToEdge && styles.mapFrameBleed,
        { width: mapWidth, height: mapHeight },
      ]}
    >
      <LinearGradient
        colors={['#0a1220', '#152038', '#0c1424']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.grid} pointerEvents="none">
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={`h-${i}`} style={[styles.gridLineH, { top: `${(i + 1) * 11}%` }]} />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={`v-${i}`} style={[styles.gridLineV, { left: `${(i + 1) * 14.2}%` }]} />
        ))}
      </View>
      <View style={styles.routeGlow} pointerEvents="none" />
      <View
        style={[
          styles.userPinAnchor,
          {
            width: U.outer,
            height: U.outer,
            left: `${userPosition.x}%`,
            top: `${userPosition.y}%`,
            marginLeft: -userAnchorOffset,
            marginTop: -userAnchorOffset,
          },
        ]}
      >
        {highlightUserPin ? (
          <Animated.View style={[styles.userPinHalo, { width: U.halo, height: U.halo, borderRadius: U.halo / 2 }, userGlowStyle]} pointerEvents="none" />
        ) : null}
        <View
          style={[styles.userPin, { width: U.inner, height: U.inner, borderRadius: U.inner / 2 }]}
        >
          <View
            style={[
              styles.userRing,
              { borderRadius: U.inner / 2 },
              highlightUserPin && styles.userRingArrived,
            ]}
            pointerEvents="none"
          />
          <Ionicons name="person" size={U.iconSize} color={colors.accent} />
        </View>
      </View>
      <Animated.View style={[styles.carWrap, { width: CAR_OUTER, height: CAR_OUTER }, carStyle]}>
        <View style={styles.vehicleGlowDisk} pointerEvents="none" />
        <LinearGradient
          colors={['rgba(94, 158, 255, 0.2)', '#1e3a5c']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.carBlob, { width: V.size, height: V.size, borderRadius: 14 }]}
        >
          <Ionicons name="car-sport" size={V.iconSize} color={colors.accentPressed} />
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

export const SummonMapCanvas = memo(SummonMapCanvasInner);

const styles = StyleSheet.create({
  mapFrame: {
    alignSelf: 'center',
    borderRadius: radius.lg,
    marginHorizontal: spacing.lg,
    overflow: 'hidden',
    ...hairlineBorder('rgba(94, 158, 255, 0.2)'),
  },
  mapFrameBleed: {
    marginHorizontal: 0,
    borderRadius: radius.xxl,
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(94, 158, 255, 0.07)',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(94, 158, 255, 0.05)',
  },
  routeGlow: {
    position: 'absolute',
    left: '18%',
    right: '18%',
    top: '12%',
    bottom: '14%',
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: 'rgba(94, 158, 255, 0.12)',
  },
  userPinAnchor: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPinHalo: {
    position: 'absolute',
    backgroundColor: 'rgba(94, 158, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(94, 158, 255, 0.35)',
  },
  userPin: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'rgba(10, 14, 18, 0.96)',
    ...hairlineBorder('rgba(94, 158, 255, 0.38)'),
  },
  userRing: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2,
    borderColor: 'rgba(94, 158, 255, 0.4)',
    opacity: 0.95,
  },
  userRingArrived: {
    borderColor: 'rgba(74, 222, 128, 0.6)',
    borderWidth: 2.5,
  },
  carWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleGlowDisk: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    backgroundColor: 'rgba(94, 158, 255, 0.22)',
    transform: [{ scale: 1.12 }],
  },
  carBlob: {
    alignItems: 'center',
    justifyContent: 'center',
    ...hairlineBorder('rgba(94, 158, 255, 0.5)'),
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 14,
    elevation: 8,
  },
});
