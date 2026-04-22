import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '../../components';
import { colors, radius, spacing } from '../../theme';

import { SPLASH_ENTRANCE_MS } from './constants';

export type SplashScreenProps = {
  /**
   * Fires once when the entrance motion has settled — use to start session restore,
   * silent token refresh, or analytics without blocking first paint.
   */
  onEntranceComplete?: () => void;
};

export function SplashScreen({ onEntranceComplete }: SplashScreenProps) {
  const onEntranceCompleteRef = useRef(onEntranceComplete);
  onEntranceCompleteRef.current = onEntranceComplete;

  const brandOpacity = useSharedValue(0);
  const brandScale = useSharedValue(0.965);
  const brandY = useSharedValue(14);
  const subtitleOpacity = useSharedValue(0);
  const subtitleY = useSharedValue(8);
  const lineScaleX = useSharedValue(0.2);
  const glowOpacity = useSharedValue(0);
  const glowBreath = useSharedValue(1);

  useEffect(() => {
    const easingOut = Easing.out(Easing.cubic);
    const easingSoft = Easing.out(Easing.quad);

    brandOpacity.value = withTiming(1, { duration: 680, easing: easingOut });
    brandScale.value = withTiming(1, { duration: 760, easing: easingOut });
    brandY.value = withTiming(0, { duration: 760, easing: easingOut });
    subtitleOpacity.value = withDelay(200, withTiming(1, { duration: 520, easing: easingSoft }));
    subtitleY.value = withDelay(200, withTiming(0, { duration: 560, easing: easingOut }));
    lineScaleX.value = withDelay(
      420,
      withTiming(1, { duration: 640, easing: Easing.out(Easing.cubic) }),
    );
    glowOpacity.value = withTiming(1, { duration: 1200, easing: easingSoft });

    glowBreath.value = withDelay(
      1300,
      withRepeat(
        withSequence(
          withTiming(1.04, { duration: 4200, easing: Easing.inOut(Easing.sin) }),
          withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        false,
      ),
    );

    const id = setTimeout(() => {
      onEntranceCompleteRef.current?.();
    }, SPLASH_ENTRANCE_MS);

    return () => clearTimeout(id);
  }, [brandOpacity, brandScale, brandY, subtitleOpacity, subtitleY, lineScaleX, glowOpacity, glowBreath]);

  const brandAnimatedStyle = useAnimatedStyle(() => ({
    opacity: brandOpacity.value,
    transform: [{ translateY: brandY.value }, { scale: brandScale.value }],
  }));

  const subtitleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
    transform: [{ translateY: subtitleY.value }],
  }));

  const lineAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: lineScaleX.value }],
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: 0.14 + glowOpacity.value * 0.16,
    transform: [{ scale: 1.02 * glowBreath.value }],
  }));

  return (
    <View style={styles.root} accessibilityLabel="VoltX loading">
      <LinearGradient
        colors={[colors.background, colors.backgroundSecondary]}
        locations={[0, 1]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.38)']}
        locations={[0.62, 1]}
        style={styles.depth}
        pointerEvents="none"
      />

      <Animated.View style={[styles.glowOrb, glowAnimatedStyle]} pointerEvents="none" />

      <View style={styles.center}>
        <Animated.View style={[styles.brandBlock, brandAnimatedStyle]}>
          <AppText variant="hero" style={styles.wordmark}>
            VoltX
          </AppText>
          <Animated.View style={[styles.wordmarkLineWrap, lineAnimatedStyle]}>
            <LinearGradient
              colors={['transparent', 'rgba(255,255,255,0.16)', 'transparent']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.wordmarkLine}
            />
          </Animated.View>
        </Animated.View>

        <Animated.View style={subtitleAnimatedStyle}>
          <AppText variant="subtitle" style={styles.subtitle}>
            Smart EV Control
          </AppText>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  depth: {
    ...StyleSheet.absoluteFillObject,
  },
  glowOrb: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: radius.pill,
    backgroundColor: colors.accentMuted,
  },
  center: {
    alignItems: 'center',
    paddingHorizontal: spacing.xxxl,
    maxWidth: 360,
  },
  brandBlock: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  wordmark: {
    letterSpacing: -1,
    marginBottom: spacing.md,
  },
  wordmarkLineWrap: {
    width: 132,
    alignItems: 'center',
  },
  wordmarkLine: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
    borderRadius: radius.pill,
  },
  subtitle: {
    textAlign: 'center',
    color: colors.textMuted,
    letterSpacing: 1.2,
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
});
