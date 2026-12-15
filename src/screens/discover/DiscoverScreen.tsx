import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppText, Button } from '@/components/atoms';
import { RecipeCard, SearchBar, StateView } from '@/components/molecules';
import { CategoryGrid, FilterBar, RecipeList } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { useDebounce } from '@/hooks/useDebounce';
import type { DiscoverScreenProps } from '@/navigation/types';
import { useFavoriteIds } from '@/hooks/useFavorites';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import type { Category, Recipe, RecipeSearchFilters } from '@/types';
import { CATEGORIES } from '@/utils/guards';

type Props = DiscoverScreenProps<'Discover'>;

const SEARCH_DEBOUNCE_MS = 400;

export function DiscoverScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<RecipeSearchFilters>({});
  const debouncedQuery = useDebounce(query, SEARCH_DEBOUNCE_MS);
  const favoriteIds = useFavoriteIds();

  const recipeOfDay = useRecipesStore(state => state.recipeOfDay);
  const search = useRecipesStore(state => state.search);
  const { loadRecipeOfDay, searchRecipes } = useRecipesStore(
    useShallow(state => ({
      loadRecipeOfDay: state.loadRecipeOfDay,
      searchRecipes: state.searchRecipes,
    })),
  );

  const isSearching =
    debouncedQuery.trim().length > 0 ||
    filters.difficulty !== undefined ||
    filters.maxDurationMin !== undefined;

  useEffect(() => {
    if (recipeOfDay.status === 'idle') {
      loadRecipeOfDay();
    }
  }, [loadRecipeOfDay, recipeOfDay.status]);

  // Recherche déclenchée par la valeur « debouncée » (≈ 400 ms après la dernière frappe).
  useEffect(() => {
    if (isSearching) {
      searchRecipes(debouncedQuery, filters);
    }
  }, [debouncedQuery, filters, isSearching, searchRecipes]);

  const retrySearch = useCallback(
    () => searchRecipes(debouncedQuery, filters),
    [debouncedQuery, filters, searchRecipes],
  );

  const openRecipe = useCallback(
    (recipe: Recipe) =>
      navigation.navigate('RecipeDetail', { recipeId: recipe.id }),
    [navigation],
  );
  const openCategory = useCallback(
    (category: Category) => navigation.navigate('Category', { category }),
    [navigation],
  );

  const header = useMemo(
    () => (
      <View>
        <AppText variant="heading" style={styles.sectionTitle}>
          ✨ Recette du jour
        </AppText>
        {recipeOfDay.status === 'error' ? (
          <StateView
            type="error"
            message={recipeOfDay.error ?? ''}
            onRetry={loadRecipeOfDay}
          />
        ) : recipeOfDay.recipe ? (
          <RecipeCard recipe={recipeOfDay.recipe} onPress={openRecipe} />
        ) : (
          <StateView type="loading" message="On choisit pour vous…" />
        )}
        <Button
          title="Tirer une autre recette"
          icon="🎲"
          variant="secondary"
          compact
          loading={
            recipeOfDay.status === 'loading' && recipeOfDay.recipe !== null
          }
          onPress={loadRecipeOfDay}
          style={styles.reroll}
        />

        <AppText variant="heading" style={styles.sectionTitle}>
          🔍 Rechercher
        </AppText>
        <SearchBar value={query} onChangeText={setQuery} />
        <FilterBar filters={filters} onChange={setFilters} />

        {isSearching ? (
          <AppText
            variant="label"
            tone="muted"
            style={{
              marginTop: theme.spacing.md,
              marginBottom: theme.spacing.sm,
            }}
          >
            {search.status === 'success'
              ? `${search.items.length} résultat(s)`
              : 'Recherche en cours…'}
          </AppText>
        ) : (
          <>
            <AppText variant="heading" style={styles.sectionTitle}>
              🗂️ Catégories
            </AppText>
            <CategoryGrid categories={CATEGORIES} onSelect={openCategory} />
          </>
        )}
      </View>
    ),
    [
      filters,
      isSearching,
      loadRecipeOfDay,
      openCategory,
      openRecipe,
      query,
      recipeOfDay,
      search.items.length,
      search.status,
      theme.spacing,
    ],
  );

  return (
    <AppLayout padded={false}>
      <RecipeList
        recipes={isSearching ? search.items : []}
        status={isSearching ? search.status : 'success'}
        error={search.error}
        onRetry={retrySearch}
        onPressRecipe={openRecipe}
        favoriteIds={favoriteIds}
        ListHeaderComponent={header}
        hideEmptyState={!isSearching}
        emptyTitle="Aucune recette trouvée"
        emptyMessage="Essayez un autre mot-clé ou retirez des filtres."
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { marginTop: 8, marginBottom: 10 },
  reroll: { alignSelf: 'flex-start', marginBottom: 16, marginTop: -4 },
});
