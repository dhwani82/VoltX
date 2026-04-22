import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { AppText } from '../AppText';
import type { CommandStatus } from '../../types';
import { colors, layout, radius, spacing } from '../../theme';

type Props = {
  /** Quick one-off messages (e.g. "Already vented") when no command pipeline is active */
  toast: string | null;
  commandStatus: CommandStatus;
  commandMessage: string | null;
};

function phaseVisuals(status: CommandStatus) {
  if (status === 'idle') {
    return { border: 'rgba(74, 222, 128, 0.22)', text: colors.success, bg: colors.surface };
  }
  switch (status) {
    case 'sending':
      return {
        border: 'rgba(245, 193, 92, 0.28)',
        text: colors.warning,
        bg: colors.warningMuted,
      };
    case 'acknowledged':
      return {
        border: 'rgba(147, 197, 253, 0.28)',
        text: colors.textPrimary,
        bg: 'rgba(59, 130, 246, 0.12)',
      };
    case 'completed':
      return {
        border: 'rgba(74, 222, 128, 0.28)',
        text: colors.success,
        bg: colors.successMuted,
      };
    default:
      return { border: 'rgba(74, 222, 128, 0.22)', text: colors.success, bg: colors.surface };
  }
}

export function FeedbackBanner({ toast, commandStatus, commandMessage }: Props) {
  const showCommand = commandStatus !== 'idle' && commandMessage != null && commandMessage.length > 0;
  const text = showCommand ? commandMessage : toast;
  if (!text) return null;

  const statusForStyle: CommandStatus = showCommand ? commandStatus : 'completed';
  const v = phaseVisuals(statusForStyle);

  return (
    <View style={styles.wrap} accessibilityLiveRegion="polite">
      <Animated.View
        key={text}
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(160)}
        style={[
          styles.inner,
          {
            backgroundColor: v.bg,
            borderColor: v.border,
          },
        ]}
      >
        <AppText variant="meta" style={[styles.text, { color: v.text }]}>
          {text}
        </AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.lg,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  inner: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  text: {
    fontWeight: '600',
    letterSpacing: 0.12,
    textAlign: 'center',
    lineHeight: 20,
  },
});
