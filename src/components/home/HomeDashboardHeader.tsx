import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../AppText';
import type { ConnectionStatus } from '../../types';
import { buildGreetingLine } from '../../utils/greeting';
import { colors, hairlineBorder, iconSizes, layout, radius, shadows, spacing } from '../../theme';

type Props = {
  driverFirstName: string;
  vehicleModelName: string;
  connection: ConnectionStatus;
  avatarInitials: string;
  onAvatarPress?: () => void;
};

function connectionIcon(status: ConnectionStatus): keyof typeof Ionicons.glyphMap {
  switch (status) {
    case 'online':
      return 'cloud-done-outline';
    case 'syncing':
      return 'cloud-outline';
    default:
      return 'cloud-offline-outline';
  }
}

function connectionIconColor(status: ConnectionStatus): string {
  switch (status) {
    case 'online':
      return colors.success;
    case 'syncing':
      return colors.warning;
    default:
      return colors.textMuted;
  }
}

function connectionLabel(status: ConnectionStatus): string {
  switch (status) {
    case 'online':
      return 'Connected';
    case 'syncing':
      return 'Syncing';
    default:
      return 'Offline';
  }
}

export function HomeDashboardHeader({
  driverFirstName,
  vehicleModelName,
  connection,
  avatarInitials,
  onAvatarPress,
}: Props) {
  const hour = new Date().getHours();
  const greeting = buildGreetingLine(hour, driverFirstName);

  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <AppText variant="meta" style={styles.greeting}>
          {greeting}
        </AppText>
        <AppText variant="section" style={styles.model}>
          {vehicleModelName}
        </AppText>
        <View style={styles.statusRow}>
          <Ionicons
            name={connectionIcon(connection)}
            size={iconSizes.section}
            color={connectionIconColor(connection)}
            style={styles.statusIcon}
          />
          <AppText variant="meta" color={colors.textMuted} style={styles.statusMeta}>
            {connectionLabel(connection)}
          </AppText>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        onPress={onAvatarPress}
        style={({ pressed }) => [styles.avatar, pressed && styles.avatarPressed]}
      >
        <AppText variant="label" style={styles.initials}>
          {avatarInitials}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.lg,
    marginBottom: spacing.lg,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  greeting: {
    color: colors.textSecondary,
    letterSpacing: -0.1,
    fontSize: 15,
    lineHeight: 22,
    textTransform: 'none',
    fontWeight: '500',
  },
  model: {
    marginTop: spacing.xxs,
    letterSpacing: -0.4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: spacing.sm,
  },
  statusIcon: {
    marginTop: 1,
  },
  statusMeta: {
    letterSpacing: 0.06,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cardElevated,
    ...hairlineBorder(colors.cardBorder),
    ...shadows.soft,
  },
  avatarPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  initials: {
    color: colors.textPrimary,
    fontSize: 13,
    letterSpacing: 0.5,
  },
});
