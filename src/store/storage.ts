import { createMMKV } from 'react-native-mmkv';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/**
 * Instance MMKV unique de l'application.
 * MMKV est un stockage clé/valeur local, rapide et synchrone : parfait pour
 * persister l'état de l'app, mais ce n'est PAS une base de données de production
 * (pas de requêtes, pas de chiffrement par défaut, pas de synchronisation, données
 * perdues à la désinstallation).
 */
export const mmkv = createMMKV({ id: 'cooknote-storage' });

/** Adaptateur MMKV au format attendu par le middleware `persist` de Zustand. */
const mmkvStateStorage: StateStorage = {
  getItem: name => mmkv.getString(name) ?? null,
  setItem: (name, value) => {
    mmkv.set(name, value);
  },
  removeItem: name => {
    mmkv.remove(name);
  },
};

/** Stockage JSON à passer à `persist({ storage: zustandStorage })`. */
export const zustandStorage = createJSONStorage(() => mmkvStateStorage);

/** Clés de persistance (une par store) : utile pour le débogage et la suppression. */
export const STORAGE_KEYS = {
  auth: 'cooknote/auth',
  recipes: 'cooknote/recipes',
  favorites: 'cooknote/favorites',
  shopping: 'cooknote/shopping',
  journal: 'cooknote/journal',
  settings: 'cooknote/settings',
  theme: 'cooknote/theme',
} as const;

/**
 * Accès clé/valeur minimal pour les préférences hors Zustand (thème du ThemeContext).
 * Les écrans n'importent jamais ce module : ils passent par les stores ou les providers.
 */
export const preferencesStorage = {
  getString: (key: string): string | undefined => mmkv.getString(key),
  setString: (key: string, value: string): void => {
    mmkv.set(key, value);
  },
};
