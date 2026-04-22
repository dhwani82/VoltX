import { Ionicons } from '@expo/vector-icons';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE, type LatLng } from 'react-native-maps';

import { SUMMON_MOVE_TICK_MS } from '../../simulation/summonSimulation';
import type { SummonPosition, SummonStatus } from '../../types/summon';
import { colors, hairlineBorder, radius, spacing } from '../../theme';
import { summonTheme } from '../../theme/summon';
import { bearingBetween, SUMMON_MAP_INITIAL_REGION, summonPositionToLatLng } from '../../maps/summonGeo';

import { SummonMapCanvas } from './SummonMapCanvas';

type Props = {
  mapWidth: number;
  mapHeight?: number;
  edgeToEdge?: boolean;
  highlightUserPin?: boolean;
  summonStatus: SummonStatus;
  vehiclePosition: SummonPosition;
  userPosition: SummonPosition;
};

const V = summonTheme.vehicle;
const U = summonTheme.userPin;

function SummonMapViewNative({
  mapWidth,
  mapHeight = 280,
  edgeToEdge = false,
  highlightUserPin = false,
  summonStatus,
  vehiclePosition,
  userPosition,
}: Props) {
  const userCoord = useMemo(
    () => summonPositionToLatLng(userPosition),
    [userPosition.x, userPosition.y],
  );

  const [vehicleCoord, setVehicleCoord] = useState<LatLng>(() => summonPositionToLatLng(vehiclePosition));
  const displayRef = useRef<LatLng>(vehicleCoord);
  const rafRef = useRef<number | null>(null);

  const [routeCoords, setRouteCoords] = useState<LatLng[]>([]);

  useEffect(() => {
    if (summonStatus === 'idle') {
      setRouteCoords([]);
      return;
    }
    setRouteCoords((prev) => {
      const pt = summonPositionToLatLng(vehiclePosition);
      const last = prev[prev.length - 1];
      if (last && last.latitude === pt.latitude && last.longitude === pt.longitude) {
        return prev;
      }
      return [...prev, pt];
    });
  }, [summonStatus, vehiclePosition.x, vehiclePosition.y]);

  useEffect(() => {
    const target = summonPositionToLatLng(vehiclePosition);
    const from = displayRef.current;
    const start = Date.now();

    const tick = () => {
      const elapsed = Date.now() - start;
      const t = Math.min(1, elapsed / SUMMON_MOVE_TICK_MS);
      const lat = from.latitude + (target.latitude - from.latitude) * t;
      const lng = from.longitude + (target.longitude - from.longitude) * t;
      const next = { latitude: lat, longitude: lng };
      displayRef.current = next;
      setVehicleCoord(next);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        displayRef.current = target;
        setVehicleCoord(target);
        rafRef.current = null;
      }
    };

    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [vehiclePosition.x, vehiclePosition.y]);

  const vehicleRotation = useMemo(
    () => bearingBetween(vehicleCoord, userCoord),
    [vehicleCoord.latitude, vehicleCoord.longitude, userCoord.latitude, userCoord.longitude],
  );

  const mapPadding = edgeToEdge ? { top: 0, right: 0, bottom: 0, left: 0 } : undefined;

  return (
    <View style={[styles.frame, edgeToEdge && styles.frameBleed, { width: mapWidth, height: mapHeight }]}>
      <MapView
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={SUMMON_MAP_INITIAL_REGION}
        mapPadding={mapPadding}
        rotateEnabled={false}
        pitchEnabled={false}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={false}
        toolbarEnabled={false}
        mapType={Platform.OS === 'ios' ? 'mutedStandard' : 'standard'}
      >
        {routeCoords.length >= 2 ? (
          <Polyline
            coordinates={routeCoords}
            strokeColor="rgba(94, 158, 255, 0.55)"
            strokeWidth={4}
            lineJoin="round"
            lineCap="round"
          />
        ) : null}

        <Marker coordinate={userCoord} tracksViewChanges={false} anchor={{ x: 0.5, y: 0.5 }}>
          <View style={styles.userMarkerWrap}>
            {highlightUserPin ? <View style={styles.userHalo} /> : null}
            <View
              style={[
                styles.userPin,
                highlightUserPin && styles.userPinArrived,
              ]}
            >
              <Ionicons name="person" size={U.iconSize} color={colors.accent} />
            </View>
          </View>
        </Marker>

        <Marker
          coordinate={vehicleCoord}
          anchor={{ x: 0.5, y: 0.5 }}
          rotation={vehicleRotation}
          flat
          tracksViewChanges={false}
        >
          <View style={styles.vehicleOuter}>
            <View style={styles.vehicleGlow} />
            <View style={styles.vehicleBlob}>
              <Ionicons name="car-sport" size={V.iconSize} color={colors.accentPressed} />
            </View>
          </View>
        </Marker>
      </MapView>
    </View>
  );
}

function SummonMapViewInner(props: Props) {
  if (Platform.OS === 'web') {
    return <SummonMapCanvas {...props} />;
  }
  return <SummonMapViewNative {...props} />;
}

export const SummonMapView = memo(SummonMapViewInner);

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    borderRadius: radius.lg,
    marginHorizontal: spacing.lg,
    overflow: 'hidden',
    ...hairlineBorder('rgba(94, 158, 255, 0.2)'),
  },
  frameBleed: {
    marginHorizontal: 0,
    borderRadius: radius.xxl,
  },
  userMarkerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  userHalo: {
    position: 'absolute',
    width: U.halo,
    height: U.halo,
    borderRadius: U.halo / 2,
    backgroundColor: 'rgba(94, 158, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(94, 158, 255, 0.35)',
  },
  userPin: {
    width: U.inner,
    height: U.inner,
    borderRadius: U.inner / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'rgba(10, 14, 18, 0.96)',
    ...hairlineBorder('rgba(94, 158, 255, 0.38)'),
  },
  userPinArrived: {
    ...hairlineBorder('rgba(74, 222, 128, 0.55)'),
  },
  vehicleOuter: {
    width: V.size + 14,
    height: V.size + 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleGlow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    backgroundColor: 'rgba(94, 158, 255, 0.22)',
    transform: [{ scale: 1.12 }],
  },
  vehicleBlob: {
    width: V.size,
    height: V.size,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(30, 58, 92, 0.95)',
    ...hairlineBorder('rgba(94, 158, 255, 0.5)'),
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
});
