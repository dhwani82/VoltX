import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '../AppText';
import { motion } from '../../motion';
import { colors, hairlineBorder, iconSizes, mergeStyles, radius, spacing } from '../../theme';
import { resolvedControlIcon, type IonGlyph } from '../../utils/controlIcons';

type Props = {
  icon: IonGlyph;
  title: string;
  subtitle?: string;
  active?: boolean;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  flex?: number;
};

export function ControlActionTile({
  icon,
  title,
  subtitle,
  active,
  loading,
  disabled,
  onPress,
  flex,
}: Props) {
  const busy = loading || disabled;
  const pressed = useSharedValue(0);
  const displayIcon = resolvedControlIcon(icon, active);

  const shellStyle = useAnimatedStyle(() => ({
    transform: [{ scale: busy ? 1 : 1 - 0.018 * pressed.value }],
  }));

  return (
    <Animated.View style={[shellStyle, flex != null && { flex }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !!busy, selected: !!active }}
        disabled={busy}
        onPress={onPress}
        onPressIn={() => {
          if (!busy) pressed.value = withTiming(1, { duration: motion.pressInMs, easing: motion.easeOutSoft });
        }}
        onPressOut={() => {
          pressed.value = withTiming(0, { duration: motion.pressOutMs, easing: motion.easeOutSoft });
        }}
        style={({ pressed: rn }) =>
          mergeStyles(
            styles.tile,
            active && styles.tileActive,
            rn && !busy && styles.tilePressed,
            disabled && !loading && styles.tileDisabled,
          )
        }
      >
        <View style={styles.iconWrap}>
          {loading ? (
            <ActivityIndicator color={colors.accent} size="small" />
          ) : (
            <Ionicons
              name={displayIcon}
              size={iconSizes.tile}
              color={active ? colors.accent : colors.textSecondary}
            />
          )}
        </View>
        <AppText variant="cardTitle" style={styles.title} numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="meta" color={colors.textMuted} style={styles.sub} numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: {
    minHeight: 118,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...hairlineBorder(colors.cardBorderMuted),
    gap: spacing.sm,
    justifyContent: 'flex-start',
  },
  tileActive: {
    borderColor: 'rgba(94, 158, 255, 0.42)',
    borderWidth: StyleSheet.hairlineWidth * 2,
    backgroundColor: colors.accentMuted,
  },
  tilePressed: {
    opacity: 0.94,
  },
  tileDisabled: {
    opacity: 0.42,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxs,
    ...hairlineBorder(colors.cardBorderMuted),
  },
  title: {
    fontSize: 15,
    letterSpacing: -0.15,
  },
  sub: {
    lineHeight: 17,
    marginTop: 'auto',
    letterSpacing: 0.04,
  },
});
