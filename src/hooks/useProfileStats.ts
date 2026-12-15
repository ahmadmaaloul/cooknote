import {
  useFavoritesStore,
  selectFavoritesCount,
} from '@/store/useFavoritesStore';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import { useUserId } from './useCurrentUser';
import { useJournalStats } from './useJournal';

export interface ProfileStats {
  favorites: number;
  created: number;
  cooked: number;
  averageRating: number | null;
}

/** Statistiques du profil, toutes dérivées des stores par sélecteurs. */
export function useProfileStats(): ProfileStats {
  const userId = useUserId();
  const favorites = useFavoritesStore(selectFavoritesCount(userId));
  const created = useRecipesStore(
    state => selectCustomRecipes(userId)(state).length,
  );
  const { cookedCount, averageRating } = useJournalStats();
  return { favorites, created, cooked: cookedCount, averageRating };
}
