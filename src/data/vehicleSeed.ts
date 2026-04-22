import type { VehicleState } from '../types/vehicleState';

const DEMO_ALERT_TS = '2026-04-20T14:25:00.000Z';

/**
 * Canonical vehicle snapshot for the Zustand store (demo + dev).
 * Reset via `resetToSeed()` reproduces this exact state for recordings.
 */
export const vehicleSeed: VehicleState = {
  vehicleId: 'vx-demo-01',
  vehicleName: 'Model V',
  modelTrim: 'Long Range · AWD',
  batteryPercent: 78,
  estimatedRangeMiles: 256,
  isLocked: true,
  climateOn: true,
  cabinTemp: 71,
  targetTemp: 70,
  chargingState: 'charging',
  chargeLimit: 90,
  electricityRatePerKwh: 0.14,
  chargeScheduleNextAt: '2026-04-20T23:00:00.000Z',
  timeToFull: 94,
  sentryMode: false,
  locationName: 'San Francisco, CA',
  connectionStatus: 'online',
  tirePressure: {
    frontLeftPsi: 42,
    frontRightPsi: 42,
    rearLeftPsi: 41,
    rearRightPsi: 41,
    status: 'nominal',
  },
  recentAlerts: [
    {
      id: 'al-1',
      severity: 'warning',
      title: 'Cabin warmer than target',
      message: 'Parked in direct sun · peak 84°F',
      detail: 'Parked in direct sun · peak 84°F',
      ts: DEMO_ALERT_TS,
    },
    {
      id: 'al-2',
      severity: 'info',
      title: 'Charge scheduled 11:00 PM',
      message: 'Off-peak · home charger',
      detail: 'Off-peak · home charger',
      ts: DEMO_ALERT_TS,
    },
    {
      id: 'al-3',
      severity: 'success',
      title: 'Vehicle locked',
      message: 'Bluetooth handshake',
      detail: 'Bluetooth handshake',
      ts: DEMO_ALERT_TS,
    },
  ],
  trunkOpen: false,
  frunkOpen: false,
  windowsVented: false,
};
