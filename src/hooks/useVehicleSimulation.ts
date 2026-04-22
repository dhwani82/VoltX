import { useEffect, useRef } from 'react';

import { evaluateSimulationAlerts } from '../alerts/vehicleAlertRules';
import {
  nextOfflineReconnectAt,
  shouldDropLinkThisTick,
  SYNCING_HANDSHAKE_MS,
} from '../simulation/connectionSimulation';
import { computeVehicleSimulationTick, SIM_TICK_MS } from '../simulation/vehicleSimulation';
import { useVehicleStateStore } from '../store/vehicleStateStore';

/**
 * Background EV simulation: pack + cabin physics on a fixed cadence, plus a
 * rare connectivity drop with automatic reconnect (offline → syncing → online).
 */
export function useVehicleSimulation() {
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reconnectAtRef = useRef<number | null>(null);

  useEffect(() => {
    const clearSyncTimer = () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };

    const applyOnline = () => {
      clearSyncTimer();
      useVehicleStateStore.getState().applyVehiclePatch({ connectionStatus: 'online' });
    };

    const beginReconnectHandshake = () => {
      useVehicleStateStore.getState().applyVehiclePatch({ connectionStatus: 'syncing' });
      clearSyncTimer();
      syncTimerRef.current = setTimeout(applyOnline, SYNCING_HANDSHAKE_MS);
    };

    const tick = () => {
      const { vehicle, applyVehiclePatch } = useVehicleStateStore.getState();
      const link = vehicle.connectionStatus;

      if (link === 'offline') {
        if (reconnectAtRef.current != null && Date.now() >= reconnectAtRef.current) {
          reconnectAtRef.current = null;
          beginReconnectHandshake();
        }
        return;
      }

      if (link === 'syncing') {
        return;
      }

      if (shouldDropLinkThisTick()) {
        reconnectAtRef.current = nextOfflineReconnectAt(Date.now());
        applyVehiclePatch({ connectionStatus: 'offline' });
        return;
      }

      const prev = vehicle;
      applyVehiclePatch(computeVehicleSimulationTick(vehicle, SIM_TICK_MS));
      const next = useVehicleStateStore.getState().vehicle;
      const alerts = evaluateSimulationAlerts(prev, next);
      if (alerts.length > 0) {
        useVehicleStateStore.getState().prependVehicleAlerts(alerts);
      }
    };

    intervalRef.current = setInterval(tick, SIM_TICK_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      reconnectAtRef.current = null;
      clearSyncTimer();
    };
  }, []);
}
