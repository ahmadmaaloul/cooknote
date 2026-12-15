import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { recipeRepository } from '@/repositories';
import { STORAGE_KEYS, zustandStorage } from './storage';

interface SettingsState {
  /** Réglage de développement : une requête du repository sur 3 échoue. */
  simulateErrors: boolean;
}

interface SettingsActions {
  setSimulateErrors: (enabled: boolean) => void;
}

export type SettingsStore = SettingsState & SettingsActions;

export const useSettingsStore = create<SettingsStore>()(
  persist(
    set => ({
      simulateErrors: false,
      setSimulateErrors: enabled => {
        recipeRepository.setSimulateErrors(enabled);
        set({ simulateErrors: enabled });
      },
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: zustandStorage,
      version: 1,
      // Après réhydratation, on réapplique le réglage au repository.
      onRehydrateStorage: () => state => {
        if (state) {
          recipeRepository.setSimulateErrors(state.simulateErrors);
        }
      },
    },
  ),
);
