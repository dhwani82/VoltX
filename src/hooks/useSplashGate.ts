import { useCallback, useEffect, useState } from 'react';

import { SPLASH_HOLD_MS } from '../screens/splash/constants';

export function useSplashGate(durationMs: number = SPLASH_HOLD_MS) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setReady(true), durationMs);
    return () => clearTimeout(id);
  }, [durationMs]);

  const dismiss = useCallback(() => setReady(true), []);

  return { ready, dismiss };
}
