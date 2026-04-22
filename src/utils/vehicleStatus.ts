import type { VehicleState } from '../types/vehicleState';

/** One-line remote summary for the controls header */
export function buildRemoteStatusLine(v: VehicleState): string {
  const parts: string[] = [];
  parts.push(v.isLocked ? 'Secured' : 'Access open');
  parts.push(v.climateOn ? 'Climate active' : 'Climate idle');
  if (v.trunkOpen) parts.push('Trunk open');
  if (v.frunkOpen) parts.push('Frunk open');
  parts.push(v.windowsVented ? 'Vented' : 'Sealed');
  return parts.join(' · ');
}
