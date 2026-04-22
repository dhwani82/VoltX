/**
 * Typed envelopes for a future remote-command API (Phase 2).
 * Not wired into the UI store yet — kept as a single contract for API work.
 */
export type ClimateMode = 'auto' | 'eco' | 'comfort' | 'defrost';

export type DoorLockAction = 'lock' | 'unlock';

export type ChargePortAction = 'open' | 'close';

export type HornPattern = 'short' | 'long';

export interface ClimateControlPayload {
  targetTempC: number;
  mode: ClimateMode;
  enabled: boolean;
}

export interface DoorControlPayload {
  action: DoorLockAction;
}

export interface ChargePortControlPayload {
  action: ChargePortAction;
}

export interface HornControlPayload {
  pattern: HornPattern;
}

export interface FrunkControlPayload {
  open: boolean;
}

export interface TrunkControlPayload {
  open: boolean;
}

export type VehicleControlAction =
  | { type: 'climate'; payload: ClimateControlPayload }
  | { type: 'door_lock'; payload: DoorControlPayload }
  | { type: 'charge_port'; payload: ChargePortControlPayload }
  | { type: 'horn'; payload: HornControlPayload }
  | { type: 'frunk'; payload: FrunkControlPayload }
  | { type: 'trunk'; payload: TrunkControlPayload }
  | { type: 'flash_lights'; payload: Record<string, never> }
  | { type: 'remote_start'; payload: { enabled: boolean } };
