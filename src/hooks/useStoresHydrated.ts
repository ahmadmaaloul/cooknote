import { useEffect, useState } from 'react';
import { allStoresHydrated, onAllStoresHydrated } from '@/store/hydration';

/** `true` quand tous les stores Zustand ont été réhydratés depuis MMKV. */
export function useStoresHydrated(): boolean {
  const [hydrated, setHydrated] = useState<boolean>(allStoresHydrated);

  useEffect(() => {
    // Abonnement nettoyé au démontage (onFinishHydration renvoie un unsubscribe).
    const unsubscribe = onAllStoresHydrated(() => setHydrated(true));
    return unsubscribe;
  }, []);

  return hydrated;
}
