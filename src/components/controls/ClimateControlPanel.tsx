import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '../AppText';
import { AnimatedLiveText } from '../ui/AnimatedLiveText';
import { motion } from '../../motion';
import { colors, hairlineBorder, mergeStyles, radius, spacing } from '../../theme';

type Props = {
  cabinTemp: number;
  targetTemp: number;
  climateOn: boolean;
  climateBusy: boolean;
  targetBusy: boolean;
  stepperLocked: boolean;
  onDelta: (deltaF: number) => void;
  onSelectStandby: () => void;
  onSelectOn: () => void;
};

export function ClimateControlPanel({
  cabinTemp,
  targetTemp,
  climateOn,
  climateBusy,
  targetBusy,
  stepperLocked,
  onDelta,
  onSelectStandby,
  onSelectOn,
}: Props) {
  const stepDisabled = stepperLocked || climateBusy || targetBusy;
  const modeSettle = useSharedValue(1);
  const readoutNudge = useSharedValue(0);
  const firstClimate = useRef(true);
  const firstTemp = useRef(true);

  useEffect(() => {
    if (firstClimate.current) {
      firstClimate.current = false;
      return;
    }
    modeSettle.value = withSequence(
      withTiming(0.985, { duration: 90, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) }),
    );
  }, [climateOn, modeSettle]);

  useEffect(() => {
    if (firstTemp.current) {
      firstTemp.current = false;
      return;
    }
    readoutNudge.value = withSequence(
      withTiming(1, { duration: 70, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: 220, easing: Easing.out(Easing.cubic) }),
    );
  }, [targetTemp, readoutNudge]);

  const segmentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: modeSettle.value }],
  }));

  const readoutStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -readoutNudge.value * 2 }],
    opacity: 1 - readoutNudge.value * 0.06,
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.stepper}>
        <StepButton
          icon="remove"
          disabled={stepDisabled}
          onPress={() => onDelta(-1)}
          accessibilityLabel="Decrease target temperature"
        />
        <Animated.View style={[styles.readout, readoutStyle]}>
          <AnimatedLiveText
            value={targetTemp}
            variant="hero"
            style={styles.temp}
            format={(n) => `${Math.round(n)}°`}
          />
          <AppText variant="meta" color={colors.textMuted}>
            Target · °F
          </AppText>
          <AnimatedLiveText
            value={cabinTemp}
            mode="temp1"
            variant="meta"
            color={colors.textSecondary}
            style={styles.cabinMeta}
            format={(n) => `Cabin ${n.toFixed(1)}°F`}
          />
        </Animated.View>
        <StepButton
          icon="add"
          disabled={stepDisabled}
          onPress={() => onDelta(1)}
          accessibilityLabel="Increase target temperature"
        />
      </View>

      <Animated.View style={[styles.segment, segmentStyle]}>
        <Pressable
          accessibilityState={{ selected: !climateOn }}
          disabled={climateBusy || !climateOn}
          onPress={onSelectStandby}
          style={({ pressed }) =>
            mergeStyles(
              styles.seg,
              !climateOn && styles.segActive,
              pressed && !climateBusy && climateOn && styles.segPressed,
            )
          }
        >
          <AppText variant="meta" style={[styles.segLabel, !climateOn && styles.segLabelActive]}>
            Standby
          </AppText>
        </Pressable>
        <Pressable
          accessibilityState={{ selected: climateOn }}
          disabled={climateBusy || climateOn}
          onPress={onSelectOn}
          style={({ pressed }) =>
            mergeStyles(
              styles.seg,
              climateOn && styles.segActive,
              pressed && !climateBusy && !climateOn && styles.segPressed,
            )
          }
        >
          <AppText variant="meta" style={[styles.segLabel, climateOn && styles.segLabelActive]}>
            Climate on
          </AppText>
        </Pressable>
      </Animated.View>
    </View>
  );
}

function StepButton({
  icon,
  disabled,
  onPress,
  accessibilityLabel,
}: {
  icon: 'add' | 'remove';
  disabled: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  const pressed = useSharedValue(0);
  const shell = useAnimatedStyle(() => ({
    transform: [{ scale: disabled ? 1 : 1 - 0.04 * pressed.value }],
  }));

  return (
    <Animated.View style={shell}>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => {
          if (!disabled) pressed.value = withTiming(1, { duration: motion.pressInMs, easing: motion.easeOutSoft });
        }}
        onPressOut={() => {
          pressed.value = withTiming(0, { duration: motion.pressOutMs, easing: motion.easeOutSoft });
        }}
        style={({ pressed: rn }) =>
          mergeStyles(styles.stepBtn, rn && !disabled && styles.stepPressed, disabled && styles.stepDisabled)
        }
      >
        <Ionicons name={icon} size={24} color={colors.textPrimary} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.lg,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepBtn: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.backgroundSecondary,
    ...hairlineBorder(colors.cardBorder),
  },
  stepPressed: {
    opacity: 0.88,
  },
  stepDisabled: {
    opacity: 0.35,
  },
  readout: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
  },
  temp: {
    letterSpacing: -1,
  },
  cabinMeta: {
    marginTop: spacing.xs,
    letterSpacing: 0.04,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    padding: spacing.xxs,
    backgroundColor: colors.backgroundSecondary,
    ...hairlineBorder(colors.cardBorderMuted),
  },
  seg: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderRadius: radius.md,
  },
  segActive: {
    backgroundColor: colors.card,
    ...hairlineBorder(colors.cardBorder),
  },
  segPressed: {
    opacity: 0.9,
  },
  segLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.2,
    textTransform: 'none',
  },
  segLabelActive: {
    color: colors.textPrimary,
  },
});
