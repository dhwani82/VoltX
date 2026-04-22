import { PropsWithChildren, useEffect } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { motion } from './constants';

type Props = PropsWithChildren<{
  /** Stagger offset from screen mount */
  delayMs?: number;
  style?: StyleProp<ViewStyle>;
}>;

/**
 * One-shot fade + slight upward settle. Use sparingly for section reveals.
 */
export function EnterSection({ delayMs = 0, style, children }: Props) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(
      delayMs,
      withTiming(1, { duration: motion.enterMs, easing: motion.easeOut }),
    );
  }, [delayMs, t]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ translateY: (1 - t.value) * motion.enterSlidePx }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
