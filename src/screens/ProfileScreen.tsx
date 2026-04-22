import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';

import { AppText, PremiumCard, ScreenContainer, SectionHeader } from '../components';
import { useTabBarInset } from '../hooks/useTabBarInset';
import { useVehicle } from '../store/vehicleStateHooks';
import { colors, layout, radius, spacing } from '../theme';

export function ProfileScreen() {
  const bottomInset = useTabBarInset();
  const vehicle = useVehicle();
  const { width: windowWidth } = useWindowDimensions();
  const contentMaxWidth = Math.min(
    layout.maxContentWidth,
    windowWidth - layout.screenPaddingX * 2,
  );

  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomInset, maxWidth: contentMaxWidth, alignSelf: 'center', width: '100%' },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <SectionHeader
          eyebrow="You"
          title="Profile"
          subtitle="Driver preferences and fleet context will live here."
          dense
        />

        <PremiumCard variant="elevated" style={styles.card}>
          <AppText variant="label" style={styles.mutedLabel}>
            Active vehicle
          </AppText>
          <AppText variant="cardTitle" style={styles.cardTitle}>
            {vehicle.vehicleName}
          </AppText>
          <AppText variant="body" style={styles.body}>
            {vehicle.modelTrim}
          </AppText>
          <AppText variant="meta" color={colors.textMuted} style={styles.meta}>
            ID · {vehicle.vehicleId}
          </AppText>
        </PremiumCard>

        <PremiumCard variant="solid" style={styles.card}>
          <AppText variant="cardTitle">VoltX</AppText>
          <AppText variant="body" style={styles.body}>
            Version 1.0.0 · design system
          </AppText>
        </PremiumCard>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: spacing.lg,
    gap: spacing.xxl,
  },
  card: {
    borderRadius: radius.xxl,
    width: '100%',
  },
  mutedLabel: {
    color: colors.textMuted,
  },
  cardTitle: {
    marginTop: spacing.sm,
  },
  body: {
    marginTop: spacing.sm,
  },
  meta: {
    marginTop: spacing.lg,
  },
});
