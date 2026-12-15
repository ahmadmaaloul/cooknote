import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ByUser } from '@/types';
import { STORAGE_KEYS, zustandStorage } from './storage';

interface FavoritesState {
  /** Identifiants des recettes favorites, par utilisateur. */
  byUser: ByUser<string[]>;
}

interface FavoritesActions {
  toggleFavorite: (userId: string, recipeId: string) => void;
  removeFavorite: (userId: string, recipeId: string) => void;
  clearUserData: (userId: string) => void;
}

export type FavoritesStore = FavoritesState & FavoritesActions;

export const EMPTY_FAVORITES: string[] = [];

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    set => ({
      byUser: {},

      toggleFavorite: (userId, recipeId) =>
        set(state => {
          const current = state.byUser[userId] ?? [];
          const next = current.includes(recipeId)
            ? current.filter(id => id !== recipeId)
            : [recipeId, ...current];
          return { byUser: { ...state.byUser, [userId]: next } };
        }),

      removeFavorite: (userId, recipeId) =>
        set(state => ({
          byUser: {
            ...state.byUser,
            [userId]: (state.byUser[userId] ?? []).filter(
              id => id !== recipeId,
            ),
          },
        })),

      clearUserData: userId =>
        set(state => {
          const byUser = { ...state.byUser };
          delete byUser[userId];
          return { byUser };
        }),
    }),
    { name: STORAGE_KEYS.favorites, storage: zustandStorage, version: 1 },
  ),
);

/* ---------- Sélecteurs ---------- */
export const selectFavoriteIds =
  (userId: string | null) =>
  (state: FavoritesStore): string[] =>
    (userId ? state.byUser[userId] : undefined) ?? EMPTY_FAVORITES;

export const selectIsFavorite =
  (userId: string | null, recipeId: string) =>
  (state: FavoritesStore): boolean =>
    userId !== null && (state.byUser[userId]?.includes(recipeId) ?? false);

/** Valeur dérivée : nombre de favoris de l'utilisateur. */
export const selectFavoritesCount =
  (userId: string | null) =>
  (state: FavoritesStore): number =>
    (userId ? state.byUser[userId]?.length : 0) ?? 0;
