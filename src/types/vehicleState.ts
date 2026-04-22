/** High-level charge session for UI + future API mapping */
export type ChargingState = 'idle' | 'plugged_in' | 'charging' | 'complete' | 'scheduled';

/** Telemetry / link quality */
export type VehicleConnectionStatus = 'online' | 'syncing' | 'offline';

/** Remote command lifecycle — used for UI + blocking duplicate sends */
export type CommandStatus = 'idle' | 'sending' | 'acknowledged' | 'completed';

export type TirePressureStatus = 'nominal' | 'low' | 'attention';

export interface TirePressureSummary {
  frontLeftPsi: number;
  frontRightPsi: number;
  rearLeftPsi: number;
  rearRightPsi: number;
  status: TirePressureStatus;
}

export type VehicleAlertSeverity = 'info' | 'success' | 'warning' | 'critical';

export interface VehicleAlert {
  id: string;
  severity: VehicleAlertSeverity;
  title: string;
  /** Secondary line (same role as `detail`; prefer `message` in new code). */
  message?: string;
  detail?: string;
  /** ISO-8601 */
  ts: string;
}

/**
 * Canonical mocked vehicle document — shape is intentionally flat for easy
 * JSON merge when wiring a real API (`applyVehiclePatch`).
 */
export interface VehicleState {
  vehicleId: string;
  vehicleName: string;
  /** Secondary line, e.g. model · trim */
  modelTrim: string;
  batteryPercent: number;
  estimatedRangeMiles: number;
  isLocked: boolean;
  climateOn: boolean;
  cabinTemp: number;
  targetTemp: number;
  chargingState: ChargingState;
  /** Target SOC limit (0–100), e.g. 90 */
  chargeLimit: number;
  /** Mock utility rate for session cost ($/kWh). */
  electricityRatePerKwh: number;
  /** Next scheduled charge window start (ISO-8601) — mock / UI only. */
  chargeScheduleNextAt: string | null;
  /**
   * Minutes until vehicle reaches `chargeLimit` while charging; `null` when idle / unknown.
   * Format for display in UI (e.g. `1h 34m`) in a presenter layer.
   */
  timeToFull: number | null;
  sentryMode: boolean;
  locationName: string;
  connectionStatus: VehicleConnectionStatus;
  tirePressure: TirePressureSummary;
  recentAlerts: VehicleAlert[];
  trunkOpen: boolean;
  frunkOpen: boolean;
  windowsVented: boolean;
}

/** Keys that may show a transient loading affordance in the UI */
export type VehicleLoadingKey =
  | 'lock'
  | 'climate'
  | 'trunk'
  | 'frunk'
  | 'windows'
  | 'lights'
  | 'targetTemp'
  | 'charge';

export type VehicleLoadingMap = Partial<Record<VehicleLoadingKey, boolean>>;
