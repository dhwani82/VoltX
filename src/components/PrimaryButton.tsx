import { ActivityIndicator, Pressable, StyleSheet, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from './AppText';
import { motion } from '../motion';
import { colors, hairlineBorder, radius, spacing } from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
};

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
  style,
  fullWidth = true,
}: Props) {
  const busy = loading || disabled;
  const pressed = useSharedValue(0);

  const shellStyle = useAnimatedStyle(() => ({
    transform: [{ scale: busy ? 1 : 1 - 0.014 * pressed.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.base,
        fullWidth && styles.fullWidth,
        (disabled || loading) && styles.disabledShell,
        style,
        shellStyle,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={onPress}
        onPressIn={() => {
          if (!busy) pressed.value = withTiming(1, { duration: motion.pressInMs, easing: motion.easeOutSoft });
        }}
        onPressOut={() => {
          pressed.value = withTiming(0, { duration: motion.pressOutMs, easing: motion.easeOutSoft });
        }}
        style={({ pressed: rnPressed }) => [
          styles.pressInner,
          rnPressed && !busy && styles.pressInnerDim,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={colors.ctaLabel} />
        ) : (
          <AppText variant="label" style={styles.label}>
            {label}
          </AppText>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: radius.lg,
    backgroundColor: colors.ctaFill,
    alignItems: 'stretch',
    justifyContent: 'center',
    ...hairlineBorder('rgba(9, 10, 12, 0.06)'),
    overflow: 'hidden',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  disabledShell: {
    opacity: 0.42,
  },
  pressInner: {
    flex: 1,
    minHeight: 54,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressInnerDim: {
    backgroundColor: colors.ctaFillPressed,
  },
  label: {
    color: colors.ctaLabel,
    letterSpacing: 0.85,
    fontSize: 13,
  },
});
