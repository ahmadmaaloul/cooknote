import { useAuthStore } from './useAuthStore';
import { useFavoritesStore } from './useFavoritesStore';
import { useJournalStore } from './useJournalStore';
import { useRecipesStore } from './useRecipesStore';
import { useSettingsStore } from './useSettingsStore';
import { useShoppingStore } from './useShoppingStore';

/**
 * Stores persistés dans MMKV. L'application attend que chacun ait terminé sa
 * réhydratation avant d'afficher la navigation et de masquer le bootsplash.
 */
export const persistedStores = [
  useAuthStore,
  useRecipesStore,
  useFavoritesStore,
  useShoppingStore,
  useJournalStore,
  useSettingsStore,
] as const;

export const allStoresHydrated = (): boolean =>
  persistedStores.every(store => store.persist.hasHydrated());

/** Appelle `callback` une fois tous les stores réhydratés. Renvoie la fonction de nettoyage. */
export function onAllStoresHydrated(callback: () => void): () => void {
  if (allStoresHydrated()) {
    callback();
    return () => undefined;
  }
  const unsubscribers = persistedStores.map(store =>
    store.persist.onFinishHydration(() => {
      if (allStoresHydrated()) {
        callback();
      }
    }),
  );
  return () => unsubscribers.forEach(unsubscribe => unsubscribe());
}
