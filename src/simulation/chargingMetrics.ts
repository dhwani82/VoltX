import type { VehicleState } from '../types/vehicleState';
import { clamp } from '../utils/math';

/** Nominal usable pack size for cost math (demo). */
export const PACK_USABLE_KWH = 75;

/**
 * Estimated USD to reach `chargeLimit` from current SOC at the mock utility rate.
 * Uses gap to limit × pack size × $/kWh (linear approximation).
 */
export function estimateChargeSessionCostUsd(
  vehicle: VehicleState,
  packKwh: number = PACK_USABLE_KWH,
): number {
  const limit = clamp(vehicle.chargeLimit, 5, 100);
  const gapPct = Math.max(0, limit - vehicle.batteryPercent) / 100;
  const kwh = gapPct * packKwh;
  return kwh * vehicle.electricityRatePerKwh;
}

export function formatEnergyCostUsd(value: number): string {
  if (value < 0.01 && value > 0) return '< $0.01';
  return `$${value.toFixed(2)}`;
}

/** Human-readable next scheduled charge from ISO (mock / local TZ). */
export function formatNextScheduledCharge(iso: string | null, now: Date = new Date()): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';

  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isTomorrow =
    d.getDate() === tomorrow.getDate() &&
    d.getMonth() === tomorrow.getMonth() &&
    d.getFullYear() === tomorrow.getFullYear();

  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (sameDay) return `Today · ${time}`;
  if (isTomorrow) return `Tomorrow · ${time}`;
  return (
    d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) +
    ` · ${time}`
  );
}
