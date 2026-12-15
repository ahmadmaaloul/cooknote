import React, { useCallback } from 'react';
import { FlatList, StyleSheet, type ListRenderItem } from 'react-native';
import { RecipeCard, StateView } from '@/components/molecules';
import { useTheme } from '@/theme';
import type { AsyncStatus, Recipe } from '@/types';

export interface RecipeListProps {
  recipes: readonly Recipe[];
  status: AsyncStatus;
  error?: string | null;
  onRetry?: () => void;
  onPressRecipe: (recipe: Recipe) => void;
  onLongPressRecipe?: (recipe: Recipe) => void;
  favoriteIds?: readonly string[];
  emptyTitle?: string;
  emptyMessage?: string;
  ListHeaderComponent?: React.ReactElement | null;
  scrollEnabled?: boolean;
  /** N'affiche aucun état vide (ex. Découvrir hors recherche). */
  hideEmptyState?: boolean;
}

/** Organisme liste de recettes avec les états chargement / vide / erreur + Réessayer. */
export function RecipeList({
  recipes,
  status,
  error,
  onRetry,
  onPressRecipe,
  onLongPressRecipe,
  favoriteIds = [],
  emptyTitle = 'Aucune recette',
  emptyMessage,
  ListHeaderComponent,
  scrollEnabled = true,
  hideEmptyState = false,
}: RecipeListProps) {
  const { theme } = useTheme();

  const renderItem = useCallback<ListRenderItem<Recipe>>(
    ({ item }) => (
      <RecipeCard
        recipe={item}
        onPress={onPressRecipe}
        onLongPress={onLongPressRecipe}
        isFavorite={favoriteIds.includes(item.id)}
      />
    ),
    [favoriteIds, onLongPressRecipe, onPressRecipe],
  );

  const renderEmpty = () => {
    if (status === 'loading' || status === 'idle') {
      return <StateView type="loading" />;
    }
    if (status === 'error') {
      return (
        <StateView
          type="error"
          message={error ?? 'Erreur inconnue.'}
          onRetry={onRetry ?? (() => undefined)}
        />
      );
    }
    return (
      <StateView
        type="empty"
        title={emptyTitle}
        message={emptyMessage}
        icon="🔎"
      />
    );
  };

  const showData = status === 'success';

  return (
    <FlatList
      data={showData ? recipes : []}
      keyExtractor={item => item.id}
      renderItem={renderItem}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={hideEmptyState ? null : renderEmpty}
      contentContainerStyle={[styles.content, { padding: theme.spacing.lg }]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      scrollEnabled={scrollEnabled}
      initialNumToRender={6}
    />
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
});
