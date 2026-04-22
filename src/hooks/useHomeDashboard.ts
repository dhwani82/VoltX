import { useCallback, useMemo } from 'react';

import type { QuickActionId } from '../components';
import { dashboardFixture } from '../data';
import { estimateChargeSessionCostUsd, formatNextScheduledCharge } from '../simulation/chargingMetrics';
import {
  deriveChargingPowerKw,
  deriveChargingSessionState,
  deriveDriveStatus,
  vehicleToHomeRangeKm,
} from '../simulation/vehicleSimulation';
import {
  useVehicle,
  useVehicleActions,
  useVehicleCommandFeedback,
  useVehicleRemoteBusy,
  useVehicleToast,
} from '../store/vehicleStateHooks';

/**
 * Composes vehicle + summon actions and memoized derived dashboard fields for Home.
 * Keeps `HomeScreen` declarative and avoids duplicating selector logic.
 */
export function useHomeDashboard() {
  const data = dashboardFixture;
  const vehicle = useVehicle();
  const actions = useVehicleActions();
  const anyBusy = useVehicleRemoteBusy();
  const toast = useVehicleToast();
  const command = useVehicleCommandFeedback();

  const chargingSession = useMemo(() => deriveChargingSessionState(vehicle), [vehicle]);
  const driveStatus = useMemo(() => deriveDriveStatus(vehicle), [vehicle]);
  const powerKw = useMemo(() => deriveChargingPowerKw(vehicle), [vehicle]);
  const rangeKm = useMemo(() => vehicleToHomeRangeKm(vehicle), [vehicle]);
  const sessionCost = useMemo(() => estimateChargeSessionCostUsd(vehicle), [vehicle]);
  const nextScheduleLabel = useMemo(
    () => formatNextScheduledCharge(vehicle.chargeScheduleNextAt),
    [vehicle.chargeScheduleNextAt],
  );

  const linkOffline = vehicle.connectionStatus === 'offline';

  const onQuickAction = useCallback(
    (id: QuickActionId) => {
      switch (id) {
        case 'lock':
          if (!vehicle.isLocked) void actions.toggleLock();
          break;
        case 'unlock':
          if (vehicle.isLocked) void actions.toggleLock();
          break;
        case 'climate':
          void actions.toggleClimate();
          break;
        case 'trunk':
          void actions.openTrunk();
          break;
        case 'lights':
          void actions.flashLights();
          break;
        default:
          break;
      }
    },
    [actions, vehicle.isLocked],
  );

  return {
    data,
    vehicle,
    actions,
    anyBusy,
    toast,
    command,
    chargingSession,
    driveStatus,
    powerKw,
    rangeKm,
    sessionCost,
    nextScheduleLabel,
    linkOffline,
    onQuickAction,
  };
}
