import React, { useCallback, useEffect, useLayoutEffect } from 'react';
import { AppLayout } from '@/components/templates';
import { RecipeList } from '@/components/organisms';
import type { DiscoverScreenProps } from '@/navigation/types';
import { useFavoriteIds } from '@/hooks/useFavorites';
import { useRecipesStore } from '@/store/useRecipesStore';
import { CATEGORY_META } from '@/theme';
import type { Recipe } from '@/types';

type Props = DiscoverScreenProps<'Category'>;

export function CategoryScreen({ navigation, route }: Props) {
  const { category } = route.params;
  const listState = useRecipesStore(state => state.byCategory[category]);
  const loadCategory = useRecipesStore(state => state.loadCategory);
  const meta = CATEGORY_META[category];
  const favoriteIds = useFavoriteIds();

  useLayoutEffect(() => {
    navigation.setOptions({ title: `${meta.emoji} ${meta.label}` });
  }, [meta, navigation]);

  useEffect(() => {
    loadCategory(category);
  }, [category, loadCategory]);

  const openRecipe = useCallback(
    (recipe: Recipe) =>
      navigation.navigate('RecipeDetail', { recipeId: recipe.id }),
    [navigation],
  );
  const retry = useCallback(
    () => loadCategory(category),
    [category, loadCategory],
  );

  return (
    <AppLayout padded={false}>
      <RecipeList
        recipes={listState?.items ?? []}
        status={listState?.status ?? 'loading'}
        error={listState?.error}
        onRetry={retry}
        onPressRecipe={openRecipe}
        favoriteIds={favoriteIds}
        emptyTitle="Aucune recette dans cette catégorie"
      />
    </AppLayout>
  );
}
