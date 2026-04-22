import { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import {
  ClimateControlPanel,
  ControlActionTile,
  ControlSectionCard,
  ControlsScreenHeader,
  FeedbackBanner,
  ScreenContainer,
} from '../components';
import { useTabBarInset } from '../hooks/useTabBarInset';
import {
  useVehicle,
  useVehicleActions,
  useVehicleCommandFeedback,
  useVehicleLoading,
  useVehicleRemoteBusy,
  useVehicleToast,
} from '../store/vehicleStateHooks';
import { layout, spacing } from '../theme';
import { buildRemoteStatusLine } from '../utils/vehicleStatus';

export function ControlsScreen() {
  const bottomInset = useTabBarInset();
  const { width: windowWidth } = useWindowDimensions();
  const vehicle = useVehicle();
  const load = useVehicleLoading();
  const anyBusy = useVehicleRemoteBusy();
  const toast = useVehicleToast();
  const command = useVehicleCommandFeedback();
  const actions = useVehicleActions();

  const contentMaxWidth = Math.min(
    layout.maxContentWidth,
    windowWidth - layout.screenPaddingX * 2,
  );

  const statusLine = useMemo(() => buildRemoteStatusLine(vehicle), [vehicle]);

  const accessBusy = !!load.lock;
  const climateBusy = !!load.climate;
  const trunkBusy = !!load.trunk;
  const frunkBusy = !!load.frunk;
  const windowsBusy = !!load.windows;
  const lightsBusy = !!load.lights;
  const targetBusy = !!load.targetTemp;

  const onClimateDelta = useCallback(
    (deltaF: number) => {
      void actions.setTargetTemp(vehicle.targetTemp + deltaF);
    },
    [actions, vehicle.targetTemp],
  );

  const onClimateStandby = useCallback(() => {
    if (vehicle.climateOn) void actions.toggleClimate();
  }, [actions, vehicle.climateOn]);

  const onClimateOn = useCallback(() => {
    if (!vehicle.climateOn) void actions.toggleClimate();
  }, [actions, vehicle.climateOn]);

  const lockIfNeeded = useCallback(() => {
    if (!vehicle.isLocked) void actions.toggleLock();
  }, [actions, vehicle.isLocked]);

  const unlockIfNeeded = useCallback(() => {
    if (vehicle.isLocked) void actions.toggleLock();
  }, [actions, vehicle.isLocked]);

  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingBottom: bottomInset,
            maxWidth: contentMaxWidth,
            alignSelf: 'center',
            width: '100%',
          },
        ]}
      >
        <ControlsScreenHeader
          vehicleName={vehicle.vehicleName}
          modelLine={vehicle.modelTrim}
          statusLine={statusLine}
          isRemoteBusy={anyBusy}
          commandStatus={command.status}
        />

        <FeedbackBanner
          toast={toast}
          commandStatus={command.status}
          commandMessage={command.message}
        />

        <ControlSectionCard
          sectionIcon="key-outline"
          eyebrow="Access"
          title="Entry & security"
          hint="Vehicle responds over secure channel."
        >
          <View style={styles.row}>
            <ControlActionTile
              flex={1}
              icon="lock-closed-outline"
              title="Lock"
              subtitle={vehicle.isLocked ? 'Secured' : 'Engage bolts'}
              active={vehicle.isLocked}
              loading={accessBusy && !vehicle.isLocked}
              disabled={accessBusy}
              onPress={lockIfNeeded}
            />
            <ControlActionTile
              flex={1}
              icon="lock-open-outline"
              title="Unlock"
              subtitle={vehicle.isLocked ? 'Disarm' : 'Open access'}
              active={!vehicle.isLocked}
              loading={accessBusy && vehicle.isLocked}
              disabled={accessBusy}
              onPress={unlockIfNeeded}
            />
          </View>
        </ControlSectionCard>

        <ControlSectionCard
          sectionIcon="partly-sunny-outline"
          eyebrow="Climate"
          title="Cabin comfort"
          hint="Target applies when climate is running."
        >
          <ClimateControlPanel
            cabinTemp={vehicle.cabinTemp}
            targetTemp={vehicle.targetTemp}
            climateOn={vehicle.climateOn}
            climateBusy={climateBusy}
            targetBusy={targetBusy}
            stepperLocked={accessBusy}
            onDelta={onClimateDelta}
            onSelectStandby={onClimateStandby}
            onSelectOn={onClimateOn}
          />
        </ControlSectionCard>

        <ControlSectionCard
          sectionIcon="cube-outline"
          eyebrow="Storage"
          title="Cargo bays"
          hint="Simulated power hatches."
        >
          <View style={styles.row}>
            <ControlActionTile
              flex={1}
              icon="archive-outline"
              title={vehicle.trunkOpen ? 'Close trunk' : 'Open trunk'}
              subtitle={vehicle.trunkOpen ? 'Rear bay open' : 'Power liftgate'}
              active={vehicle.trunkOpen}
              loading={trunkBusy}
              disabled={anyBusy && !trunkBusy && !frunkBusy}
              onPress={() => void actions.openTrunk()}
            />
            <ControlActionTile
              flex={1}
              icon="triangle-outline"
              title={vehicle.frunkOpen ? 'Close frunk' : 'Open frunk'}
              subtitle={vehicle.frunkOpen ? 'Front bay open' : 'Front storage'}
              active={vehicle.frunkOpen}
              loading={frunkBusy}
              disabled={anyBusy && !trunkBusy && !frunkBusy}
              onPress={() => void actions.openFrunk()}
            />
          </View>
        </ControlSectionCard>

        <ControlSectionCard
          sectionIcon="scan-outline"
          eyebrow="Windows"
          title="Cabin glass"
          hint="Vent cracks all windows slightly."
        >
          <View style={styles.row}>
            <ControlActionTile
              flex={1}
              icon="expand-outline"
              title="Vent"
              subtitle="Crack for airflow"
              active={vehicle.windowsVented}
              loading={windowsBusy}
              disabled={anyBusy && !windowsBusy}
              onPress={() => void actions.ventWindows()}
            />
            <ControlActionTile
              flex={1}
              icon="contract-outline"
              title="Close"
              subtitle="Seal cabin"
              active={!vehicle.windowsVented}
              loading={windowsBusy}
              disabled={anyBusy && !windowsBusy}
              onPress={() => void actions.closeWindows()}
            />
          </View>
        </ControlSectionCard>

        <ControlSectionCard
          sectionIcon="bulb-outline"
          eyebrow="Lights"
          title="Exterior"
          hint="Brief flash — ideal in parking structures."
        >
          <ControlActionTile
            icon="flash-outline"
            title="Flash lights"
            subtitle="Headlights + signature pulse"
            loading={lightsBusy}
            disabled={anyBusy && !lightsBusy}
            onPress={() => void actions.flashLights()}
          />
        </ControlSectionCard>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingTop: spacing.lg,
    gap: spacing.xxl,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
});
