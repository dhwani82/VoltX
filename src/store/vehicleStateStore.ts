import { create } from 'zustand';
import type { StoreApi } from 'zustand';

import { resetVehicleAlertDedupe } from '../alerts/vehicleAlertRules';
import { vehicleSeed } from '../data';
import { estimateMinutesToChargeLimit } from '../simulation/vehicleSimulation';
import type {
  CommandStatus,
  VehicleAlert,
  VehicleLoadingKey,
  VehicleLoadingMap,
  VehicleState,
} from '../types/vehicleState';

const BANNER_MS = 2400;

let bannerTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleBanner(set: (p: Partial<VehicleStateStore>) => void, message: string) {
  if (bannerTimer) clearTimeout(bannerTimer);
  set({ toast: message });
  bannerTimer = setTimeout(() => {
    set({ toast: null });
    bannerTimer = null;
  }, BANNER_MS);
}

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function cloneVehicle(): VehicleState {
  const s = vehicleSeed;
  return {
    ...s,
    recentAlerts: s.recentAlerts.map((a) => ({ ...a })),
    tirePressure: { ...s.tirePressure },
  };
}

function setLoading(
  set: (fn: (state: VehicleStateStore) => Partial<VehicleStateStore> | VehicleStateStore) => void,
  key: VehicleLoadingKey,
  value: boolean,
) {
  set((state) => ({
    loading: { ...state.loading, [key]: value },
  }));
}

function anyCommandInFlight(state: VehicleStateStore): boolean {
  return state.commandStatus !== 'idle' || Object.values(state.loading).some(Boolean);
}

function clampChargeLimitPct(n: number): number {
  return Math.min(100, Math.max(50, Math.round(n)));
}

function applyChargingStart(get: () => VehicleStateStore) {
  const v = get().vehicle;
  if (v.batteryPercent >= v.chargeLimit - 0.05) {
    get().applyVehiclePatch({
      chargingState: 'complete',
      timeToFull: null,
      batteryPercent: Math.min(v.batteryPercent, v.chargeLimit),
    });
    return;
  }
  get().applyVehiclePatch({
    chargingState: 'charging',
    timeToFull: estimateMinutesToChargeLimit(v),
  });
}

function applyChargingStop(get: () => VehicleStateStore) {
  get().applyVehiclePatch({ chargingState: 'idle', timeToFull: null });
}

/**
 * Simulated remote command: sending → latency → acknowledged → latency → apply → completed.
 */
async function runCommandPipeline(
  set: StoreApi<VehicleStateStore>['setState'],
  get: () => VehicleStateStore,
  key: VehicleLoadingKey,
  apply: () => void,
  completedMessage = 'Completed',
): Promise<void> {
  if (anyCommandInFlight(get())) return;

  if (bannerTimer) {
    clearTimeout(bannerTimer);
    bannerTimer = null;
  }

  set((s) => ({
    loading: { ...s.loading, [key]: true },
    toast: null,
    commandStatus: 'sending',
    commandMessage: 'Sending command...',
  }));

  try {
    await delay(randomBetween(500, 1200));
    set({ commandStatus: 'acknowledged', commandMessage: 'Vehicle acknowledged' });
    await delay(randomBetween(500, 1000));
    apply();
    set({ commandStatus: 'completed', commandMessage: completedMessage });
    await delay(randomBetween(900, 1600));
  } finally {
    setLoading(set, key, false);
    set({ commandStatus: 'idle', commandMessage: null });
  }
}

function clampTempF(n: number): number {
  return Math.min(84, Math.max(60, Math.round(n)));
}

function touchAlerts(alerts: VehicleAlert[], prepend: VehicleAlert, max = MAX_ALERTS): VehicleAlert[] {
  return [prepend, ...alerts.filter((a) => a.id !== prepend.id)].slice(0, max);
}

const MAX_ALERTS = 20;

function normalizeIncomingAlert(a: VehicleAlert): VehicleAlert {
  const body = a.message ?? a.detail ?? '';
  const detailLine = a.detail ?? (body || undefined);
  return {
    ...a,
    id: a.id || `alt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    ts: a.ts || new Date().toISOString(),
    message: body || undefined,
    detail: detailLine,
  };
}

function pickAlertToastTitle(alerts: VehicleAlert[]): string | null {
  const a =
    alerts.find((x) => x.severity === 'critical') ??
    alerts.find((x) => x.severity === 'warning') ??
    alerts.find((x) => x.severity === 'success');
  return a?.title ?? null;
}

export interface VehicleStateStore {
  vehicle: VehicleState;
  loading: VehicleLoadingMap;
  toast: string | null;
  commandStatus: CommandStatus;
  commandMessage: string | null;

  /** Merge server / websocket payloads — primary extension point for API work */
  applyVehiclePatch: (patch: Partial<VehicleState>) => void;
  /** Prepend proactive / system alerts (newest first). Optional toast for important severities. */
  prependVehicleAlerts: (alerts: VehicleAlert[]) => void;
  resetToSeed: () => void;

  toggleLock: () => Promise<void>;
  toggleClimate: () => Promise<void>;
  openTrunk: () => Promise<void>;
  openFrunk: () => Promise<void>;
  ventWindows: () => Promise<void>;
  closeWindows: () => Promise<void>;
  flashLights: () => Promise<void>;
  setTargetTemp: (tempF: number) => Promise<void>;
  /** Smart charging — remote commands (see simulation tick). */
  startCharging: () => Promise<void>;
  stopCharging: () => Promise<void>;
  setChargeLimit: (percent: number) => Promise<void>;
  /** Convenience: start, stop, or end session from a single control. */
  toggleChargingSession: () => Promise<void>;
}

export const useVehicleStateStore = create<VehicleStateStore>((set, get) => ({
  vehicle: cloneVehicle(),
  loading: {},
  toast: null,
  commandStatus: 'idle',
  commandMessage: null,

  applyVehiclePatch: (patch) =>
    set((s) => ({
      vehicle: {
        ...s.vehicle,
        ...patch,
        recentAlerts: patch.recentAlerts ?? s.vehicle.recentAlerts,
        tirePressure: patch.tirePressure
          ? { ...s.vehicle.tirePressure, ...patch.tirePressure }
          : s.vehicle.tirePressure,
      },
    })),

  prependVehicleAlerts: (incoming) => {
    if (incoming.length === 0) return;
    set((s) => {
      const existing = new Set(s.vehicle.recentAlerts.map((x) => x.id));
      const next = incoming.map(normalizeIncomingAlert).filter((a) => !existing.has(a.id));
      if (next.length === 0) return {};
      const merged = [...next, ...s.vehicle.recentAlerts].slice(0, MAX_ALERTS);
      const toastTitle = pickAlertToastTitle(next);
      if (toastTitle) scheduleBanner(set, toastTitle);
      return { vehicle: { ...s.vehicle, recentAlerts: merged } };
    });
  },

  resetToSeed: () => {
    if (bannerTimer) {
      clearTimeout(bannerTimer);
      bannerTimer = null;
    }
    resetVehicleAlertDedupe();
    set({
      vehicle: cloneVehicle(),
      loading: {},
      toast: null,
      commandStatus: 'idle',
      commandMessage: null,
    });
  },

  toggleLock: async () => {
    if (anyCommandInFlight(get())) return;
    await runCommandPipeline(set, get, 'lock', () => {
      const v = get().vehicle;
      const next = !v.isLocked;
      set({
        vehicle: {
          ...v,
          isLocked: next,
          recentAlerts: touchAlerts(v.recentAlerts, {
            id: `evt-${Date.now()}`,
            severity: 'success',
            title: next ? 'Vehicle locked' : 'Vehicle unlocked',
            message: next ? 'Secured remotely.' : 'Access is open.',
            detail: next ? 'Secured remotely.' : 'Access is open.',
            ts: new Date().toISOString(),
          }),
        },
      });
    }, 'Completed');
  },

  toggleClimate: async () => {
    if (anyCommandInFlight(get())) return;
    await runCommandPipeline(set, get, 'climate', () => {
      const v = get().vehicle;
      const next = !v.climateOn;
      set({
        vehicle: {
          ...v,
          climateOn: next,
        },
      });
    }, 'Completed');
  },

  openTrunk: async () => {
    if (anyCommandInFlight(get())) return;
    await runCommandPipeline(set, get, 'trunk', () => {
      const v = get().vehicle;
      const open = !v.trunkOpen;
      set({
        vehicle: {
          ...v,
          trunkOpen: open,
          recentAlerts: touchAlerts(v.recentAlerts, {
            id: `evt-${Date.now()}`,
            severity: 'info',
            title: open ? 'Trunk opened' : 'Trunk closed',
            ts: new Date().toISOString(),
          }),
        },
      });
    }, 'Completed');
  },

  openFrunk: async () => {
    if (anyCommandInFlight(get())) return;
    await runCommandPipeline(set, get, 'frunk', () => {
      const v = get().vehicle;
      const open = !v.frunkOpen;
      set({
        vehicle: {
          ...v,
          frunkOpen: open,
          recentAlerts: touchAlerts(v.recentAlerts, {
            id: `evt-${Date.now()}`,
            severity: 'info',
            title: open ? 'Frunk opened' : 'Frunk closed',
            ts: new Date().toISOString(),
          }),
        },
      });
    }, 'Completed');
  },

  ventWindows: async () => {
    if (anyCommandInFlight(get())) return;
    const v = get().vehicle;
    if (v.windowsVented) {
      scheduleBanner(set, 'Already vented');
      return;
    }
    await runCommandPipeline(set, get, 'windows', () => {
      set({
        vehicle: {
          ...get().vehicle,
          windowsVented: true,
          recentAlerts: touchAlerts(get().vehicle.recentAlerts, {
            id: `evt-${Date.now()}`,
            severity: 'info',
            title: 'Windows vented',
            ts: new Date().toISOString(),
          }),
        },
      });
    }, 'Completed');
  },

  closeWindows: async () => {
    if (anyCommandInFlight(get())) return;
    const v = get().vehicle;
    if (!v.windowsVented) {
      scheduleBanner(set, 'Already sealed');
      return;
    }
    await runCommandPipeline(set, get, 'windows', () => {
      set({
        vehicle: {
          ...get().vehicle,
          windowsVented: false,
          recentAlerts: touchAlerts(get().vehicle.recentAlerts, {
            id: `evt-${Date.now()}`,
            severity: 'success',
            title: 'Windows closed',
            ts: new Date().toISOString(),
          }),
        },
      });
    }, 'Completed');
  },

  flashLights: async () => {
    if (anyCommandInFlight(get())) return;
    await runCommandPipeline(set, get, 'lights', () => {
      const v = get().vehicle;
      set({
        vehicle: {
          ...v,
          recentAlerts: touchAlerts(v.recentAlerts, {
            id: `evt-${Date.now()}`,
            severity: 'success',
            title: 'Lights flashed',
            ts: new Date().toISOString(),
          }),
        },
      });
    }, 'Completed');
  },

  setTargetTemp: async (tempF: number) => {
    if (anyCommandInFlight(get())) return;
    const next = clampTempF(tempF);
    await runCommandPipeline(set, get, 'targetTemp', () => {
      const v = get().vehicle;
      set({
        vehicle: {
          ...v,
          targetTemp: next,
        },
      });
    }, 'Completed');
  },

  startCharging: async () => {
    if (anyCommandInFlight(get())) return;
    if (get().vehicle.chargingState === 'charging') return;
    await runCommandPipeline(set, get, 'charge', () => applyChargingStart(get), 'Completed');
  },

  stopCharging: async () => {
    if (anyCommandInFlight(get())) return;
    const v = get().vehicle;
    if (v.chargingState !== 'charging' && v.chargingState !== 'complete') return;
    await runCommandPipeline(set, get, 'charge', () => applyChargingStop(get), 'Completed');
  },

  setChargeLimit: async (percent: number) => {
    if (anyCommandInFlight(get())) return;
    const next = clampChargeLimitPct(percent);
    await runCommandPipeline(set, get, 'charge', () => {
      const v = get().vehicle;
      const patch: Partial<VehicleState> = { chargeLimit: next };
      if (v.batteryPercent >= next - 0.05) {
        patch.chargingState = 'complete';
        patch.timeToFull = null;
      } else if (v.chargingState === 'charging') {
        patch.timeToFull = estimateMinutesToChargeLimit({ ...v, chargeLimit: next });
      }
      get().applyVehiclePatch(patch);
    }, 'Completed');
  },

  toggleChargingSession: async () => {
    if (anyCommandInFlight(get())) return;
    const v = get().vehicle;
    if (v.chargingState === 'charging') {
      await runCommandPipeline(set, get, 'charge', () => applyChargingStop(get), 'Completed');
      return;
    }
    if (v.chargingState === 'complete') {
      await runCommandPipeline(set, get, 'charge', () => applyChargingStop(get), 'Completed');
      return;
    }
    await runCommandPipeline(set, get, 'charge', () => applyChargingStart(get), 'Completed');
  },
}));
