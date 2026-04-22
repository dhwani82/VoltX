/**
 * Minimum time the splash stays visible before handoff (tabs, auth shell, etc.).
 * Keep ≥ `SPLASH_ENTRANCE_MS` so the wordmark finishes before transition.
 */
export const SPLASH_HOLD_MS = 2600;

/** When entrance motion is considered complete — `onEntranceComplete` fires at this mark */
export const SPLASH_ENTRANCE_MS = 880;
