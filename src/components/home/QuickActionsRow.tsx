import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '../AppText';
import { motion } from '../../motion';
import { colors, hairlineBorder, iconSizes, layout, radius, spacing } from '../../theme';

export type QuickActionId = 'lock' | 'unlock' | 'climate' | 'trunk' | 'lights';

type Item = {
  id: QuickActionId;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const ITEMS: Item[] = [
  { id: 'lock', label: 'Lock', icon: 'lock-closed-outline' },
  { id: 'unlock', label: 'Unlock', icon: 'lock-open-outline' },
  { id: 'climate', label: 'Climate', icon: 'thermometer-outline' },
  { id: 'trunk', label: 'Trunk', icon: 'cube-outline' },
  { id: 'lights', label: 'Lights', icon: 'bulb-outline' },
];

type Props = {
  onAction?: (id: QuickActionId) => void;
  /** When true, chips ignore presses (e.g. remote command in flight). */
  disabled?: boolean;
};

function QuickChip({
  item,
  onAction,
  disabled,
}: {
  item: Item;
  onAction?: (id: QuickActionId) => void;
  disabled?: boolean;
}) {
  const pressed = useSharedValue(0);

  const shell = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - 0.022 * pressed.value }],
  }));

  return (
    <Animated.View style={[styles.chipGrow, shell]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={item.label}
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled}
        hitSlop={layout.hitSlop}
        onPress={() => onAction?.(item.id)}
        onPressIn={() => {
          pressed.value = withTiming(1, { duration: motion.pressInMs, easing: motion.easeOutSoft });
        }}
        onPressOut={() => {
          pressed.value = withTiming(0, { duration: motion.pressOutMs, easing: motion.easeOutSoft });
        }}
        style={({ pressed: rn }) => [styles.chip, rn && !disabled && styles.chipRn, disabled && styles.chipDisabled]}
      >
        <View style={styles.iconCircle}>
          <Ionicons name={item.icon} size={iconSizes.tile} color={colors.textSecondary} />
        </View>
        <AppText variant="meta" style={styles.label} numberOfLines={1}>
          {item.label}
        </AppText>
      </Pressable>
    </Animated.View>
  );
}

export function QuickActionsRow({ onAction, disabled }: Props) {
  return (
    <View style={styles.wrap}>
      {ITEMS.map((item) => (
        <QuickChip key={item.id} item={item} onAction={onAction} disabled={disabled} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    gap: spacing.sm,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  chipGrow: {
    flex: 1,
    minWidth: 56,
  },
  chip: {
    minHeight: 86,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxs,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    ...hairlineBorder(colors.cardBorder),
  },
  chipRn: {
    backgroundColor: colors.surface,
  },
  chipDisabled: {
    opacity: 0.42,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.backgroundSecondary,
    ...hairlineBorder(colors.cardBorderMuted),
  },
  label: {
    color: colors.textMuted,
    fontSize: 10,
    letterSpacing: 0.48,
    textAlign: 'center',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
});
