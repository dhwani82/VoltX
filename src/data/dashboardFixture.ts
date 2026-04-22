import type { HomeDashboardData } from '../types';

/** Fixed timestamps so portfolio screenshots and storybook runs stay identical. */
const DEMO_TS = '2026-04-20T14:30:00.000Z';

/**
 * Static home dashboard payload for Phase 1 (read-only UI).
 * Replace with API / cache hydration in Phase 2.
 */
export const dashboardFixture: HomeDashboardData = {
  driverFirstName: 'Alex',
  vehicleModelName: 'Model V',
  connection: 'online',
  avatarInitials: 'AV',
  batteryPercent: 78,
  estimatedRangeKm: 412,
  locked: true,
  driveStatus: 'parked',
  charging: {
    state: 'charging',
    batteryPercent: 78,
    targetLimitPercent: 90,
    timeToFullMinutes: 94,
    powerKw: 11.0,
  },
  insights: [
    {
      id: 'ins-1',
      tone: 'warning',
      title: 'Cabin temperature higher than usual',
      subtitle: 'Last parked · 28°C peak',
      timestamp: DEMO_TS,
    },
    {
      id: 'ins-2',
      tone: 'charging',
      title: 'Charging scheduled for 11:00 PM',
      subtitle: 'Off-peak window · garage',
      timestamp: DEMO_TS,
    },
    {
      id: 'ins-3',
      tone: 'success',
      title: 'Vehicle locked successfully',
      subtitle: 'Bluetooth handshake',
      timestamp: DEMO_TS,
    },
  ],
};
