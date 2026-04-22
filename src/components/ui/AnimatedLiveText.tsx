import { memo, useCallback, useEffect, useState } from 'react';
import { TextProps } from 'react-native';
import {
  Easing,
  runOnJS,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '../AppText';
import { motion } from '../../motion';
import type { TypographyVariant } from '../../theme';

export type AnimatedLiveMode = 'percent' | 'rangeKm' | 'temp1' | 'degInt' | 'kw';

type Props = {
  value: number;
  mode?: AnimatedLiveMode;
  format?: (n: number) => string;
  variant?: TypographyVariant;
  color?: string;
  style?: TextProps['style'];
  durationMs?: number;
};

function defaultFormat(mode: AnimatedLiveMode | undefined, v: number): string {
  switch (mode) {
    case 'percent':
      return `${Math.round(v)}%`;
    case 'rangeKm':
      return `${Math.round(v)} km`;
    case 'temp1':
      return `${v.toFixed(1)}°F`;
    case 'degInt':
      return `${Math.round(v)}°`;
    case 'kw':
      return `${v.toFixed(1)} kW`;
    default:
      return `${Math.round(v)}`;
  }
}

function defaultDuration(mode: AnimatedLiveMode | undefined, override?: number): number {
  if (override != null) return override;
  switch (mode) {
    case 'temp1':
      return motion.live.tempMs;
    case 'kw':
      return motion.live.numberMs;
    default:
      return motion.live.numberMs;
  }
}

function AnimatedLiveTextInner({
  value,
  mode,
  format,
  variant = 'body',
  color,
  style,
  durationMs,
}: Props) {
  const fmt = useCallback(
    (n: number) => (format ? format(n) : defaultFormat(mode, n)),
    [format, mode],
  );

  const shared = useSharedValue(value);
  const [text, setText] = useState(() => fmt(value));

  const dur = defaultDuration(mode, durationMs);

  const setFromWorklet = useCallback(
    (v: number) => {
      setText(fmt(v));
    },
    [fmt],
  );

  useEffect(() => {
    shared.value = withTiming(value, {
      duration: dur,
      easing: Easing.out(Easing.cubic),
    });
  }, [dur, shared, value]);

  useAnimatedReaction(
    () => shared.value,
    (current) => {
      runOnJS(setFromWorklet)(current);
    },
  );

  return (
    <AppText variant={variant} color={color} style={style}>
      {text}
    </AppText>
  );
}

export const AnimatedLiveText = memo(AnimatedLiveTextInner);
