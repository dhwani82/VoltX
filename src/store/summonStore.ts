import { create } from 'zustand';

import {
  computeEtaSecondsFromVehicleToUser,
  resolveSummonStatusTransition,
  stepVehicleTowardUser,
  SUMMON_DEFAULT_USER_POSITION,
  SUMMON_INITIAL_VEHICLE_POSITION,
  SUMMON_MOVE_TICK_MS,
  SUMMON_REQUEST_MS,
  SUMMON_SPEED_UNITS_PER_SECOND,
} from '../simulation/summonSimulation';
import type { SummonPosition, SummonStatus } from '../types/summon';

let requestTimer: ReturnType<typeof setTimeout> | null = null;
let moveInterval: ReturnType<typeof setInterval> | null = null;

function clearSummonTimers(): void {
  if (requestTimer) {
    clearTimeout(requestTimer);
    requestTimer = null;
  }
  if (moveInterval) {
    clearInterval(moveInterval);
    moveInterval = null;
  }
}

function idleSummonState(): Pick<
  SummonStore,
  | 'summonStatus'
  | 'vehiclePosition'
  | 'userPosition'
  | 'etaSeconds'
  | 'hasTriggeredArrivalHaptic'
> {
  return {
    summonStatus: 'idle',
    vehiclePosition: { ...SUMMON_INITIAL_VEHICLE_POSITION },
    userPosition: { ...SUMMON_DEFAULT_USER_POSITION },
    etaSeconds: 0,
    hasTriggeredArrivalHaptic: false,
  };
}

export interface SummonStore {
  summonStatus: SummonStatus;
  vehiclePosition: SummonPosition;
  userPosition: SummonPosition;
  /** Seconds remaining from distance ÷ speed; recomputed whenever `vehiclePosition` updates in the store. */
  etaSeconds: number;
  /** One-shot arrival-imminent haptic per summon cycle (reset on new summon / idle). */
  hasTriggeredArrivalHaptic: boolean;

  startSummon: () => void;
  /** Deterministic movement tick — also driven internally every `SUMMON_MOVE_TICK_MS` while active. */
  updateVehiclePosition: () => void;
  /** Dismiss session (e.g. Done after arrival). */
  completeSummon: () => void;
  /** Cancel mid-flight or close from modal. */
  endSummon: () => void;
  /** Internal: mark arrival-imminent feedback as fired (see `useSummonArrivalHaptic`). */
  markArrivalHapticTriggered: () => void;
}

export const useSummonStore = create<SummonStore>((set, get) => ({
  ...idleSummonState(),

  markArrivalHapticTriggered: () => set({ hasTriggeredArrivalHaptic: true }),

  startSummon: () => {
    if (get().summonStatus !== 'idle') return;
    clearSummonTimers();

    const user = get().userPosition;
    const start = { ...SUMMON_INITIAL_VEHICLE_POSITION };

    set({
      summonStatus: 'requesting',
      vehiclePosition: start,
      etaSeconds: computeEtaSecondsFromVehicleToUser(start, user, SUMMON_SPEED_UNITS_PER_SECOND),
      hasTriggeredArrivalHaptic: false,
    });

    requestTimer = setTimeout(() => {
      requestTimer = null;
      set({ summonStatus: 'summoning' });
      moveInterval = setInterval(() => {
        get().updateVehiclePosition();
      }, SUMMON_MOVE_TICK_MS);
    }, SUMMON_REQUEST_MS);
  },

  updateVehiclePosition: () => {
    const s = get();
    if (s.summonStatus !== 'summoning' && s.summonStatus !== 'approaching') return;

    const { next, distanceAfter } = stepVehicleTowardUser(
      s.vehiclePosition,
      s.userPosition,
      SUMMON_SPEED_UNITS_PER_SECOND,
      SUMMON_MOVE_TICK_MS,
    );

    const etaSeconds = computeEtaSecondsFromVehicleToUser(next, s.userPosition, SUMMON_SPEED_UNITS_PER_SECOND);
    const summonStatus = resolveSummonStatusTransition(s.summonStatus, distanceAfter);

    if (summonStatus === 'arrived') {
      clearSummonTimers();
      set({
        vehiclePosition: { ...s.userPosition },
        etaSeconds: 0,
        summonStatus: 'arrived',
      });
      return;
    }

    set({
      vehiclePosition: next,
      etaSeconds,
      summonStatus,
    });
  },

  completeSummon: () => {
    clearSummonTimers();
    set(idleSummonState());
  },

  endSummon: () => {
    clearSummonTimers();
    set(idleSummonState());
  },
}));
