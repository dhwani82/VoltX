/**
 * Tunables for the mock connectivity layer used by `useVehicleSimulation`.
 * Rare random drops with delayed reconnect keep offline / syncing UI exercised.
 */
export const LINK_DROP_PROBABILITY_PER_TICK = 0.00075;

export const OFFLINE_RECONNECT_DELAY_MS_MIN = 4000;
export const OFFLINE_RECONNECT_DELAY_MS_MAX = 9500;

/** Time spent in `syncing` before returning to `online`. */
export const SYNCING_HANDSHAKE_MS = 1300;

export function nextOfflineReconnectAt(nowMs: number): number {
  const span = OFFLINE_RECONNECT_DELAY_MS_MAX - OFFLINE_RECONNECT_DELAY_MS_MIN;
  return nowMs + OFFLINE_RECONNECT_DELAY_MS_MIN + Math.random() * span;
}

export function shouldDropLinkThisTick(): boolean {
  return Math.random() < LINK_DROP_PROBABILITY_PER_TICK;
}
