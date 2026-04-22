import { useShallow } from 'zustand/react/shallow';

import type { CommandStatus, VehicleState } from '../types/vehicleState';

import { useVehicleStateStore } from './vehicleStateStore';

/** Full vehicle document */
export function useVehicle(): VehicleState {
  return useVehicleStateStore((s) => s.vehicle);
}

/** Transient command flags — spinners / disabling unrelated tiles */
export function useVehicleLoading() {
  return useVehicleStateStore((s) => s.loading);
}

export function useVehicleToast() {
  return useVehicleStateStore((s) => s.toast);
}

export function useVehicleCommandFeedback(): { status: CommandStatus; message: string | null } {
  return useVehicleStateStore(
    useShallow((s) => ({
      status: s.commandStatus,
      message: s.commandMessage,
    })),
  );
}

/** True while a remote command pipeline is running (blocks duplicate taps). */
export function useVehicleRemoteBusy(): boolean {
  return useVehicleStateStore(
    (s) => s.commandStatus !== 'idle' || Object.values(s.loading).some(Boolean),
  );
}

/**
 * Stable action bundle — avoids re-renders when unrelated vehicle fields change
 * (compare to selecting the entire store).
 */
export function useVehicleActions() {
  return useVehicleStateStore(
    useShallow((s) => ({
      applyVehiclePatch: s.applyVehiclePatch,
      resetToSeed: s.resetToSeed,
      toggleLock: s.toggleLock,
      toggleClimate: s.toggleClimate,
      openTrunk: s.openTrunk,
      openFrunk: s.openFrunk,
      ventWindows: s.ventWindows,
      closeWindows: s.closeWindows,
      flashLights: s.flashLights,
      setTargetTemp: s.setTargetTemp,
      startCharging: s.startCharging,
      stopCharging: s.stopCharging,
      setChargeLimit: s.setChargeLimit,
      toggleChargingSession: s.toggleChargingSession,
    })),
  );
}

/** Narrow subscription to derived vehicle fields */
export function useVehicleSelector<T>(selector: (v: VehicleState) => T): T {
  return useVehicleStateStore((s) => selector(s.vehicle));
}

/** Example composed selector for energy surfaces */
export function useVehicleEnergySummary() {
  return useVehicleStateStore(
    useShallow((s) => ({
      batteryPercent: s.vehicle.batteryPercent,
      rangeMiles: s.vehicle.estimatedRangeMiles,
      chargingState: s.vehicle.chargingState,
    })),
  );
}

export function useLockPresentation() {
  return useVehicleStateStore(
    useShallow((s) => ({
      isLocked: s.vehicle.isLocked,
      lockBusy: !!s.loading.lock,
    })),
  );
}
