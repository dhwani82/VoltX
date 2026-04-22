import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '../AppText';
import { motion } from '../../motion';
import { colors, spacing } from '../../theme';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export function GhostTextButton({ label, onPress, disabled }: Props) {
  const pressed = useSharedValue(0);

  const shell = useAnimatedStyle(() => ({
    opacity: disabled ? 0.35 : 1 - 0.1 * pressed.value,
    transform: [{ scale: disabled ? 1 : 1 - 0.02 * pressed.value }],
  }));

  return (
    <Animated.View style={[styles.wrap, shell]}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => {
          if (!disabled) pressed.value = withTiming(1, { duration: motion.pressInMs, easing: motion.easeOutSoft });
        }}
        onPressOut={() => {
          pressed.value = withTiming(0, { duration: motion.pressOutMs, easing: motion.easeOutSoft });
        }}
        style={styles.hit}
      >
        <AppText variant="subtitle" style={styles.label}>
          {label}
        </AppText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'center',
  },
  hit: {
    minHeight: 48,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
    justifyContent: 'center',
  },
  label: {
    color: colors.textMuted,
    letterSpacing: 0.4,
    fontSize: 14,
    fontWeight: '500',
  },
});
