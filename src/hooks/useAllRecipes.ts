import { useEffect, useMemo } from 'react';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import type { AsyncStatus, Recipe } from '@/types';
import { useUserId } from './useCurrentUser';

/** Catalogue + recettes personnelles de l'utilisateur (charge le catalogue si besoin). */
export function useAllRecipes(): {
  recipes: Recipe[];
  status: AsyncStatus;
  error: string | null;
  reload: () => void;
} {
  const userId = useUserId();
  const catalog = useRecipesStore(state => state.catalog);
  const loadCatalog = useRecipesStore(state => state.loadCatalog);
  const customRecipes = useRecipesStore(selectCustomRecipes(userId));

  useEffect(() => {
    if (catalog.status === 'idle') {
      loadCatalog();
    }
  }, [catalog.status, loadCatalog]);

  const recipes = useMemo(
    () => [
      ...customRecipes,
      ...[...catalog.items].sort((a, b) =>
        a.title.localeCompare(b.title, 'fr'),
      ),
    ],
    [catalog.items, customRecipes],
  );

  return {
    recipes,
    status: catalog.status,
    error: catalog.error,
    reload: loadCatalog,
  };
}
