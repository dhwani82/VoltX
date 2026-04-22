import type { VehicleState } from '../types/vehicleState';
import { clamp } from '../utils/math';

/** Wall-clock cadence for the background engine (ms). */
export const SIM_TICK_MS = 2500;

/** Nominal miles at 100% SOC — keeps displayed range aligned with pack level. */
/** Matches `vehicleSeed` (256 mi @ 78% SOC). */
const FULL_RANGE_MILES = 328;

/** Outdoor / ambient reference for cabin drift when climate is off (°F). */
const DEFAULT_AMBIENT_F = 72;

/** Parasitic + standby loss (% SOC per minute) when not actively charging. */
const IDLE_DRAIN_PER_MIN = 0.014;

/** Extra draw when HVAC is running (% SOC per minute). */
const CLIMATE_EXTRA_DRAIN_PER_MIN = 0.028;

/**
 * Peak L2-style charge rate (% SOC per minute) before taper. Taper applies in
 * the last `CHARGE_TAPER_BAND_SOC` percent to the charge limit.
 */
export const CHARGE_SOC_PER_MIN = 12 / 94;

/** SOC window (points to limit) where charge rate eases off toward full. */
export const CHARGE_TAPER_BAND_SOC = 8;

export function chargeTaperFactor(remainingToLimitSoc: number): number {
  if (remainingToLimitSoc >= CHARGE_TAPER_BAND_SOC) return 1;
  return clamp(remainingToLimitSoc / CHARGE_TAPER_BAND_SOC, 0.14, 1);
}

/** Cabin approaches target / ambient with this fraction of the gap per tick. */
const CABIN_TRACK_K = 0.085;

/** Max absolute cabin delta per tick (°F). */
const CABIN_MAX_STEP_F = 0.35;

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function milesToKm(miles: number): number {
  return miles * 1.609344;
}

/**
 * Deterministic vehicle physics for one simulation tick.
 * Connection drops are handled outside so this module stays easy to reason about.
 */
export function computeVehicleSimulationTick(
  vehicle: VehicleState,
  deltaMs: number,
  ambientTempF: number = DEFAULT_AMBIENT_F,
): Partial<VehicleState> {
  const dtMin = deltaMs / 60_000;
  const patch: Partial<VehicleState> = {};

  const limit = clamp(vehicle.chargeLimit, 5, 100);
  const charging = vehicle.chargingState === 'charging';
  const complete = vehicle.chargingState === 'complete';

  let battery = vehicle.batteryPercent;

  const holdingFull = complete && battery >= limit - 0.2;

  if (charging && battery < limit - 0.01) {
    const remaining = limit - battery;
    const taper = chargeTaperFactor(remaining);
    const dSoc = CHARGE_SOC_PER_MIN * taper * dtMin;
    battery = clamp(battery + dSoc, 0, limit);
    if (battery >= limit - 0.05) {
      battery = limit;
      patch.chargingState = 'complete';
      patch.timeToFull = null;
    } else {
      patch.chargingState = 'charging';
      patch.timeToFull = estimateMinutesToChargeLimit({
        ...vehicle,
        batteryPercent: battery,
        chargeLimit: limit,
        chargingState: 'charging',
      });
    }
    patch.batteryPercent = round1(battery);
  } else if (!holdingFull) {
    let drain = IDLE_DRAIN_PER_MIN * dtMin;
    if (vehicle.climateOn) drain += CLIMATE_EXTRA_DRAIN_PER_MIN * dtMin;
    battery = clamp(battery - drain, 0, 100);
    patch.batteryPercent = round1(battery);

    if (vehicle.chargingState === 'complete' && battery < limit - 0.25) {
      patch.chargingState = 'idle';
      patch.timeToFull = null;
    }
  }

  const cabinTarget = vehicle.climateOn ? vehicle.targetTemp : ambientTempF;
  let cabin = vehicle.cabinTemp;
  const gap = cabinTarget - cabin;
  const step = clamp(gap * CABIN_TRACK_K, -CABIN_MAX_STEP_F, CABIN_MAX_STEP_F);
  cabin = round1(cabin + (Math.abs(gap) < 0.05 ? gap : step));
  patch.cabinTemp = cabin;

  const soc = patch.batteryPercent ?? vehicle.batteryPercent;
  patch.estimatedRangeMiles = Math.round(soc * (FULL_RANGE_MILES / 100));

  return patch;
}

export function deriveDriveStatus(vehicle: VehicleState): 'parked' | 'charging' | 'ready' | 'driving' {
  if (vehicle.chargingState === 'charging') return 'charging';
  if (vehicle.batteryPercent >= 55) return 'ready';
  return 'parked';
}

export function deriveChargingSessionState(
  vehicle: VehicleState,
): 'idle' | 'plugged' | 'charging' | 'complete' {
  switch (vehicle.chargingState) {
    case 'charging':
      return 'charging';
    case 'complete':
      return 'complete';
    case 'plugged_in':
      return 'plugged';
    default:
      return 'idle';
  }
}

export function deriveChargingPowerKw(vehicle: VehicleState): number | null {
  if (vehicle.chargingState !== 'charging') return null;
  const limit = clamp(vehicle.chargeLimit, 5, 100);
  const remaining = limit - vehicle.batteryPercent;
  const taper = chargeTaperFactor(remaining);
  const peakKw = 11;
  const t = vehicle.batteryPercent / 100;
  const wobble = 0.28 * Math.sin(t * 12.989);
  return clamp(peakKw * taper + wobble, 1.8, 11.6);
}

export function vehicleToHomeRangeKm(vehicle: VehicleState): number {
  return Math.round(milesToKm(vehicle.estimatedRangeMiles));
}

/**
 * Integrates the same tapered rate model as `computeVehicleSimulationTick` to
 * predict time-to-limit (minutes).
 */
export function estimateMinutesToChargeLimit(vehicle: VehicleState): number {
  let battery = vehicle.batteryPercent;
  const limit = clamp(vehicle.chargeLimit, 5, 100);
  if (battery >= limit - 0.05) return 1;

  let minutes = 0;
  const dtMin = SIM_TICK_MS / 60_000;
  const maxIter = 40_000;
  for (let i = 0; i < maxIter && battery < limit - 0.01; i++) {
    const remaining = limit - battery;
    const taper = chargeTaperFactor(remaining);
    const dSoc = CHARGE_SOC_PER_MIN * taper * dtMin;
    if (dSoc < 1e-8) break;
    battery = clamp(battery + dSoc, 0, limit);
    minutes += dtMin;
  }
  return Math.max(1, Math.round(minutes));
}
