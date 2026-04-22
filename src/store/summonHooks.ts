import { useShallow } from 'zustand/react/shallow';

import { useSummonStore } from './summonStore';

/** Stable action references for screens and navigation. */
export function useSummonActions(): {
  startSummon: () => void;
  completeSummon: () => void;
  endSummon: () => void;
} {
  return useSummonStore(
    useShallow((s) => ({
      startSummon: s.startSummon,
      completeSummon: s.completeSummon,
      endSummon: s.endSummon,
    })),
  );
}
