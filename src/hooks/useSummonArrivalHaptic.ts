import { useEffect } from 'react';

import { notifySummonArrivalImminent } from '../feedback/summonArrivalFeedback';
import { ARRIVING_NOW_ETA_THRESHOLD } from '../simulation/summonSimulation';
import type { SummonStatus } from '../types/summon';
import { useSummonStore } from '../store/summonStore';

const ACTIVE_FOR_ARRIVAL_HAPTIC: ReadonlySet<SummonStatus> = new Set([
  'summoning',
  'approaching',
]);

/**
 * Fires one haptic when ETA first drops into the “Arriving now” window (≤ threshold seconds).
 * Resets each summon via `hasTriggeredArrivalHaptic` on the store.
 */
export function useSummonArrivalHaptic(
  summonStatus: SummonStatus,
  etaSeconds: number,
  hasTriggeredArrivalHaptic: boolean,
): void {
  const markTriggered = useSummonStore((s) => s.markArrivalHapticTriggered);

  useEffect(() => {
    if (summonStatus === 'idle') {
      return;
    }
    if (hasTriggeredArrivalHaptic) {
      return;
    }
    if (!ACTIVE_FOR_ARRIVAL_HAPTIC.has(summonStatus)) {
      return;
    }
    if (etaSeconds <= 0) {
      return;
    }
    if (etaSeconds > ARRIVING_NOW_ETA_THRESHOLD) {
      return;
    }

    notifySummonArrivalImminent();
    markTriggered();
  }, [summonStatus, etaSeconds, hasTriggeredArrivalHaptic, markTriggered]);
}
