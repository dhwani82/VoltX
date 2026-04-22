import { PlatformPressable } from '@react-navigation/elements';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';

import { motion } from '../motion';

/**
 * Subtle compress on press; spring return. Keeps PlatformPressable behavior (a11y, href).
 */
export function PremiumTabBarButton({ children, style, ...rest }: BottomTabBarButtonProps) {
  const pressed = useSharedValue(0);

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - 0.035 * pressed.value }],
  }));

  return (
    <Animated.View style={[{ flex: 1 }, scaleStyle]}>
      <PlatformPressable
        {...rest}
        style={style}
        onPressIn={(e) => {
          pressed.value = withTiming(1, { duration: motion.pressInMs, easing: motion.easeOutSoft });
          rest.onPressIn?.(e);
        }}
        onPressOut={(e) => {
          pressed.value = withSpring(0, motion.spring);
          rest.onPressOut?.(e);
        }}
      >
        {children}
      </PlatformPressable>
    </Animated.View>
  );
}
