import { useCallback } from 'react';
import {
  selectFavoriteIds,
  selectIsFavorite,
  useFavoritesStore,
} from '@/store/useFavoritesStore';
import { useUserId } from './useCurrentUser';

/** Favoris de l'utilisateur connecté. */
export function useFavoriteIds(): string[] {
  const userId = useUserId();
  return useFavoritesStore(selectFavoriteIds(userId));
}

/** État favori d'une recette + action pour basculer. */
export function useFavoriteToggle(recipeId: string): {
  isFavorite: boolean;
  toggle: () => void;
} {
  const userId = useUserId();
  const isFavorite = useFavoritesStore(selectIsFavorite(userId, recipeId));
  const toggleFavorite = useFavoritesStore(state => state.toggleFavorite);
  const toggle = useCallback(() => {
    if (userId) {
      toggleFavorite(userId, recipeId);
    }
  }, [recipeId, toggleFavorite, userId]);
  return { isFavorite, toggle };
}
