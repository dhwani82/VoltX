import type { SummonPosition, SummonStatus } from '../types/summon';

/** Map-space coordinates (0–100 × 0–100, top-left origin). */
export const SUMMON_DEFAULT_USER_POSITION: SummonPosition = { x: 50, y: 86 };

export const SUMMON_INITIAL_VEHICLE_POSITION: SummonPosition = { x: 50, y: 16 };

/** Time in `requesting` before switching to `summoning` and starting movement. */
export const SUMMON_REQUEST_MS = 1000;

/** Position / ETA integration cadence — matches store interval. */
export const SUMMON_MOVE_TICK_MS = 500;

/**
 * Constant approach speed in map units per second (deterministic straight-line motion).
 * Tuned so a ~70 unit path completes in ~28–32s with 500ms ticks — no randomness.
 */
export const SUMMON_SPEED_UNITS_PER_SECOND = 2.35;

/** When remaining distance drops below this, status becomes `approaching`. */
export const SUMMON_CLOSE_DISTANCE_UNITS = 18;

/** When remaining distance drops below this, the vehicle has `arrived`. */
export const SUMMON_ARRIVED_DISTANCE_UNITS = 1.15;

/** ETA ≤ this value (seconds) uses the “Arriving now” copy + one-shot haptic window. */
export const ARRIVING_NOW_ETA_THRESHOLD = 3;

export function summonDistance(a: SummonPosition, b: SummonPosition): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * ETA from remaining straight-line distance and constant speed (map units / second).
 * `ceil(distance / speed)` — never negative; 0 when within arrival threshold.
 */
export function etaSecondsFromDistance(distance: number, speedUnitsPerSecond: number): number {
  if (distance <= SUMMON_ARRIVED_DISTANCE_UNITS) return 0;
  return Math.max(0, Math.ceil(distance / speedUnitsPerSecond));
}

/** Reusable ETA from live vehicle vs user positions (same model as the simulation step). */
export function computeEtaSecondsFromVehicleToUser(
  vehicle: SummonPosition,
  user: SummonPosition,
  speedUnitsPerSecond: number,
): number {
  return etaSecondsFromDistance(summonDistance(vehicle, user), speedUnitsPerSecond);
}

/**
 * Moves the vehicle toward the user along the straight line by a bounded step.
 * Never overshoots past the user pin.
 */
export function stepVehicleTowardUser(
  vehicle: SummonPosition,
  user: SummonPosition,
  speedUnitsPerSecond: number,
  dtMs: number,
): { next: SummonPosition; distanceAfter: number } {
  const dx = user.x - vehicle.x;
  const dy = user.y - vehicle.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= 1e-9) {
    return { next: { ...user }, distanceAfter: 0 };
  }
  const ux = dx / dist;
  const uy = dy / dist;
  const maxStep = speedUnitsPerSecond * (dtMs / 1000);
  const step = Math.min(maxStep, dist);
  const next: SummonPosition = {
    x: vehicle.x + ux * step,
    y: vehicle.y + uy * step,
  };
  const distanceAfter = summonDistance(next, user);
  if (distanceAfter < 0.05) {
    return { next: { ...user }, distanceAfter: 0 };
  }
  return { next, distanceAfter };
}

export function resolveSummonStatusTransition(
  prior: SummonStatus,
  distanceAfter: number,
): SummonStatus {
  if (prior !== 'summoning' && prior !== 'approaching') return prior;
  if (distanceAfter <= SUMMON_ARRIVED_DISTANCE_UNITS) return 'arrived';
  if (prior === 'summoning' && distanceAfter < SUMMON_CLOSE_DISTANCE_UNITS) return 'approaching';
  return prior;
}

export function formatSummonEta(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

export function getSummonStatusLabel(status: SummonStatus): string {
  switch (status) {
    case 'requesting':
      return 'Requesting';
    case 'summoning':
      return 'Summoning';
    case 'approaching':
      return 'Approaching';
    case 'arrived':
      return 'Arrived';
    default:
      return '';
  }
}

export type SummonEtaVisualKind =
  | 'idle_hint'
  | 'requesting'
  | 'countdown'
  | 'arriving_now'
  | 'arrived';

export function getSummonEtaVisualKind(
  summonStatus: SummonStatus,
  etaSeconds: number,
): SummonEtaVisualKind {
  if (summonStatus === 'idle') return 'idle_hint';
  if (summonStatus === 'arrived') return 'arrived';
  if (summonStatus === 'requesting') return 'requesting';
  if (etaSeconds > ARRIVING_NOW_ETA_THRESHOLD) return 'countdown';
  return 'arriving_now';
}

/**
 * Primary ETA line (secondary to `getSummonFlowHeadline` during active drive).
 * Rules: > threshold → "Arriving in X second(s)"; else → "Arriving now". Idle / requesting / arrived → null.
 */
export function formatSummonEtaPrimaryLine(
  summonStatus: SummonStatus,
  etaSeconds: number,
): string | null {
  if (summonStatus === 'idle' || summonStatus === 'arrived' || summonStatus === 'requesting') {
    return null;
  }
  if (etaSeconds > ARRIVING_NOW_ETA_THRESHOLD) {
    const n = Math.max(1, Math.floor(etaSeconds));
    return n === 1 ? 'Arriving in 1 second' : `Arriving in ${n} seconds`;
  }
  return 'Arriving now';
}

/** Main narrative line for the summon flow (one per phase). */
export function getSummonFlowHeadline(status: SummonStatus): string | null {
  switch (status) {
    case 'idle':
      return null;
    case 'requesting':
      return 'Sending request...';
    case 'summoning':
      return 'Vehicle is on the way';
    case 'approaching':
      return 'Vehicle is nearby';
    case 'arrived':
      return 'Vehicle has arrived';
    default:
      return null;
  }
}

/** Supplementary line under headline / ETA. */
export function getSummonStatusSubtitle(status: SummonStatus): string | null {
  switch (status) {
    case 'idle':
      return 'Pull your vehicle to your location.';
    case 'requesting':
      return null;
    case 'summoning':
    case 'approaching':
      return null;
    case 'arrived':
      return 'Welcome aboard.';
    default:
      return null;
  }
}
