import type { VehicleAlert, VehicleState } from '../types/vehicleState';

/** Ticks at 2.5s cadence before reminding about an unlocked vehicle (~10s). */
const UNLOCKED_REMINDER_TICKS = 4;

/** Cabin temp (°F) crossing triggers a comfort alert. */
const CABIN_HIGH_F = 86;

/** Pack % crossing triggers low-energy alert (one-shot per downward cross). */
const BATTERY_LOW_PCT = 20;

let unlockedStreak = 0;
let unlockedReminderSent = false;

export function resetVehicleAlertDedupe(): void {
  unlockedStreak = 0;
  unlockedReminderSent = false;
}

function nowIso(): string {
  return new Date().toISOString();
}

/**
 * Proactive alerts from simulation deltas (newest events should be prepended by the store).
 */
export function evaluateSimulationAlerts(prev: VehicleState, next: VehicleState): VehicleAlert[] {
  const out: VehicleAlert[] = [];

  if (prev.chargingState === 'charging' && next.chargingState === 'complete') {
    const msg = `Charge limit ${Math.round(next.chargeLimit)}% reached. Ready to unplug.`;
    out.push({
      id: `alt-charge-${Date.now()}`,
      severity: 'success',
      title: 'Charging complete',
      message: msg,
      detail: msg,
      ts: nowIso(),
    });
  }

  if (prev.batteryPercent > BATTERY_LOW_PCT && next.batteryPercent <= BATTERY_LOW_PCT) {
    const msg = `Battery at ${Math.round(next.batteryPercent)}% · Find a charger when convenient.`;
    out.push({
      id: `alt-low-${Date.now()}`,
      severity: 'warning',
      title: 'Low battery',
      message: msg,
      detail: msg,
      ts: nowIso(),
    });
  }

  if (prev.cabinTemp < CABIN_HIGH_F && next.cabinTemp >= CABIN_HIGH_F) {
    const msg = `Cabin about ${next.cabinTemp.toFixed(1)}°F · Climate or ventilate if needed.`;
    out.push({
      id: `alt-cabin-${Date.now()}`,
      severity: 'warning',
      title: 'High cabin temperature',
      message: msg,
      detail: msg,
      ts: nowIso(),
    });
  }

  if (next.isLocked) {
    unlockedStreak = 0;
    unlockedReminderSent = false;
  } else {
    unlockedStreak += 1;
    if (unlockedStreak >= UNLOCKED_REMINDER_TICKS && !unlockedReminderSent) {
      unlockedReminderSent = true;
      const msg = 'Vehicle has been unlocked for a while · Secure from Controls when done.';
      out.push({
        id: `alt-unlock-${Date.now()}`,
        severity: 'warning',
        title: 'Vehicle left unlocked',
        message: msg,
        detail: msg,
        ts: nowIso(),
      });
    }
  }

  return out;
}
