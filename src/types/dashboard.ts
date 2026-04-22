export type ConnectionStatus = 'online' | 'syncing' | 'offline';

export type VehicleDriveStatus = 'parked' | 'charging' | 'ready' | 'driving';

export type ChargingSessionState = 'idle' | 'plugged' | 'charging' | 'complete';

export type DashboardInsightTone = 'neutral' | 'info' | 'success' | 'warning' | 'charging';

export interface DashboardInsight {
  id: string;
  tone: DashboardInsightTone;
  title: string;
  subtitle?: string;
  /** ISO timestamp for ordering / future formatting */
  timestamp: string;
}

export interface ChargingSummary {
  state: ChargingSessionState;
  batteryPercent: number;
  targetLimitPercent: number;
  /** Minutes until limit reached; null when not applicable */
  timeToFullMinutes: number | null;
  /** Optional live power readout */
  powerKw: number | null;
}

export interface HomeDashboardData {
  driverFirstName: string;
  vehicleModelName: string;
  connection: ConnectionStatus;
  avatarInitials: string;
  batteryPercent: number;
  estimatedRangeKm: number;
  locked: boolean;
  driveStatus: VehicleDriveStatus;
  charging: ChargingSummary;
  insights: DashboardInsight[];
}
