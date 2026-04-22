import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { motion } from '../motion';
import { colors, hairlineBorder, layout, mergeStyles, radius } from '../theme';

type Props = {
  name: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
  /** Accent ring + fill — use for on / selected */
  state?: 'default' | 'active';
  size?: 'md' | 'lg';
  style?: ViewStyle;
};

const sizes = {
  md: { box: 48, icon: 24 },
  lg: { box: 56, icon: 28 },
} as const;

export function IconButton({
  name,
  onPress,
  accessibilityLabel,
  state = 'default',
  size = 'md',
  style,
}: Props) {
  const dim = sizes[size];
  const pressed = useSharedValue(0);

  const shell = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - 0.028 * pressed.value }],
    opacity: 1 - 0.08 * pressed.value,
  }));

  return (
    <Animated.View
      style={[
        shell,
        {
          width: dim.box,
          height: dim.box,
          borderRadius: radius.lg,
        },
        style,
      ]}
    >
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        hitSlop={layout.hitSlop}
        onPress={onPress}
        onPressIn={() => {
          pressed.value = withTiming(1, { duration: motion.pressInMs, easing: motion.easeOutSoft });
        }}
        onPressOut={() => {
          pressed.value = withTiming(0, { duration: motion.pressOutMs, easing: motion.easeOutSoft });
        }}
        style={({ pressed: rn }) =>
          mergeStyles(
            styles.base,
            rn && styles.rnPressed,
            state === 'active' && styles.activeRing,
          )
        }
      >
        <Ionicons
          name={name}
          size={dim.icon}
          color={state === 'active' ? colors.accent : colors.textSecondary}
        />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    ...hairlineBorder(colors.cardBorder),
  },
  rnPressed: {
    backgroundColor: colors.surface,
  },
  activeRing: {
    borderColor: colors.accent,
    backgroundColor: colors.accentMuted,
  },
});
