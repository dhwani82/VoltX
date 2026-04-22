import { StyleSheet, View } from 'react-native';

import { AppText } from '../AppText';
import { StatusPill } from '../StatusPill';
import { KickerRow } from '../ui/KickerRow';
import type { CommandStatus } from '../../types';
import { colors, iconSizes, layout, spacing } from '../../theme';

type Props = {
  vehicleName: string;
  modelLine: string;
  statusLine: string;
  isRemoteBusy: boolean;
  commandStatus: CommandStatus;
};

function remotePill(commandStatus: CommandStatus, isRemoteBusy: boolean) {
  if (!isRemoteBusy && commandStatus === 'idle') {
    return { tone: 'success' as const, label: 'Linked', icon: 'link-outline' as const };
  }
  switch (commandStatus) {
    case 'sending':
      return { tone: 'warning' as const, label: 'Sending', icon: 'cloud-upload-outline' as const };
    case 'acknowledged':
      return { tone: 'active' as const, label: 'Acknowledged', icon: 'checkmark-circle-outline' as const };
    case 'completed':
      return { tone: 'success' as const, label: 'Completed', icon: 'checkmark-done-outline' as const };
    default:
      return { tone: 'active' as const, label: 'Sending', icon: 'cloud-upload-outline' as const };
  }
}

export function ControlsScreenHeader({
  vehicleName,
  modelLine,
  statusLine,
  isRemoteBusy,
  commandStatus,
}: Props) {
  const pill = remotePill(commandStatus, isRemoteBusy);

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <View style={styles.copy}>
          <KickerRow icon="radio-outline" iconSize={iconSizes.micro} gap={6}>
            <AppText variant="meta" color={colors.textMuted} style={styles.remoteMeta}>
              Remote
            </AppText>
          </KickerRow>
          <AppText variant="section" style={styles.name}>
            {vehicleName}
          </AppText>
          <AppText variant="subtitle" style={styles.model}>
            {modelLine}
          </AppText>
        </View>
        <StatusPill tone={pill.tone} label={pill.label} icon={pill.icon} />
      </View>
      <AppText variant="body" style={styles.status} numberOfLines={3}>
        {statusLine}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.lg,
    marginBottom: spacing.xl,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  remoteMeta: {
    letterSpacing: 0.06,
  },
  name: {
    marginTop: 2,
    letterSpacing: -0.4,
  },
  model: {
    marginTop: 2,
    color: colors.textSecondary,
  },
  status: {
    color: colors.textSecondary,
    lineHeight: 22,
    letterSpacing: -0.06,
  },
});
