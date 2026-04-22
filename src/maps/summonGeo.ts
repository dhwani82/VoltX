import type { LatLng, Region } from 'react-native-maps';

import type { SummonPosition } from '../types/summon';

/**
 * Map region for the summon simulation — abstract 0–100 coords map into this viewport.
 * Centered on a plausible EV / campus context (demo).
 */
export const SUMMON_MAP_INITIAL_REGION: Region = {
  latitude: 37.3362,
  longitude: -122.0318,
  latitudeDelta: 0.011,
  longitudeDelta: 0.011,
};

export function summonPositionToLatLng(p: SummonPosition): LatLng {
  const { latitude, longitude, latitudeDelta, longitudeDelta } = SUMMON_MAP_INITIAL_REGION;
  const northLat = latitude + latitudeDelta / 2;
  const southLat = latitude - latitudeDelta / 2;
  const westLng = longitude - longitudeDelta / 2;
  const eastLng = longitude + longitudeDelta / 2;
  const lat = northLat + (p.y / 100) * (southLat - northLat);
  const lng = westLng + (p.x / 100) * (eastLng - westLng);
  return { latitude: lat, longitude: lng };
}

/** Bearing in degrees (0 = north, clockwise) from vehicle toward target — for map marker rotation. */
export function bearingBetween(from: LatLng, to: LatLng): number {
  const φ1 = (from.latitude * Math.PI) / 180;
  const φ2 = (to.latitude * Math.PI) / 180;
  const Δλ = ((to.longitude - from.longitude) * Math.PI) / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const θ = Math.atan2(y, x);
  return ((θ * 180) / Math.PI + 360) % 360;
}
