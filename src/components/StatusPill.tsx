import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from './AppText';
import { colors, hairlineBorder, iconSizes, radius, spacing } from '../theme';

export type StatusPillTone = 'neutral' | 'success' | 'warning' | 'danger' | 'active';

type Props = {
  label: string;
  tone?: StatusPillTone;
  /** Optional leading glyph — keeps pills scannable without clutter */
  icon?: keyof typeof Ionicons.glyphMap;
};

const toneStyles: Record<
  StatusPillTone,
  { bg: string; border: string; text: string }
> = {
  neutral: {
    bg: 'rgba(255, 255, 255, 0.05)',
    border: colors.cardBorderMuted,
    text: colors.textSecondary,
  },
  success: {
    bg: colors.successMuted,
    border: 'rgba(74, 222, 128, 0.2)',
    text: colors.success,
  },
  warning: {
    bg: colors.warningMuted,
    border: 'rgba(245, 193, 92, 0.22)',
    text: colors.warning,
  },
  danger: {
    bg: colors.dangerMuted,
    border: 'rgba(240, 128, 128, 0.22)',
    text: colors.danger,
  },
  active: {
    bg: colors.accentActiveFill,
    border: 'rgba(94, 158, 255, 0.28)',
    text: colors.accent,
  },
};

export function StatusPill({ label, tone = 'neutral', icon }: Props) {
  const t = toneStyles[tone];
  const settle = useSharedValue(1);
  const signature = `${label}|${tone}|${icon ?? ''}`;
  const prev = useRef<string | null>(null);

  useEffect(() => {
    if (prev.current == null) {
      prev.current = signature;
      return;
    }
    if (prev.current === signature) return;
    prev.current = signature;
    settle.value = withSequence(
      withTiming(0.92, { duration: 95, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) }),
    );
  }, [signature, settle]);

  const anim = useAnimatedStyle(() => ({
    opacity: settle.value,
    transform: [{ scale: 0.985 + 0.015 * settle.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.pill,
        icon ? styles.pillWithIcon : styles.pillTextOnly,
        { backgroundColor: t.bg },
        hairlineBorder(t.border),
        anim,
      ]}
    >
      <View style={styles.inner}>
        {icon ? <Ionicons name={icon} size={iconSizes.pill} color={t.text} /> : null}
        <AppText variant="meta" style={[styles.label, { color: t.text }]}>
          {label}
        </AppText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderRadius: radius.md,
    paddingVertical: 5,
  },
  pillWithIcon: {
    paddingHorizontal: spacing.sm + 2,
  },
  pillTextOnly: {
    paddingHorizontal: spacing.md,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  label: {
    letterSpacing: 0.48,
    textTransform: 'uppercase',
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 13,
  },
});
