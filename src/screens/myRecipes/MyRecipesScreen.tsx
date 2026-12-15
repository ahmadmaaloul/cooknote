import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import { Button } from '@/components/atoms';
import { SegmentedControl } from '@/components/molecules';
import { RecipeList } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { useUserId } from '@/hooks/useCurrentUser';
import { useFavoriteIds } from '@/hooks/useFavorites';
import { useRecipeTransfer } from '@/hooks/useRecipeTransfer';
import type { MyRecipesScreenProps } from '@/navigation/types';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import type { Recipe } from '@/types';
import { deletePhoto } from '@/utils/photoStorage';

type Props = MyRecipesScreenProps<'MyRecipes'>;
type Segment = 'favorites' | 'mine';

const SEGMENTS = [
  { value: 'favorites', label: '❤️ Favoris' },
  { value: 'mine', label: '✍️ Créées par moi' },
] as const;

export function MyRecipesScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const userId = useUserId();
  const [segment, setSegment] = useState<Segment>('favorites');
  const favoriteIds = useFavoriteIds();
  const customRecipes = useRecipesStore(selectCustomRecipes(userId));
  const catalog = useRecipesStore(state => state.catalog);
  const loadCatalog = useRecipesStore(state => state.loadCatalog);
  const deleteCustomRecipe = useRecipesStore(state => state.deleteCustomRecipe);
  const transfer = useRecipeTransfer();

  useEffect(() => {
    if (catalog.status === 'idle') {
      loadCatalog();
    }
  }, [catalog.status, loadCatalog]);

  // Favoris = recettes du catalogue ou personnelles dont l'id est dans la liste.
  const favorites = useMemo(() => {
    const all = new Map<string, Recipe>(
      [...catalog.items, ...customRecipes].map(recipe => [recipe.id, recipe]),
    );
    return favoriteIds
      .map(id => all.get(id))
      .filter((recipe): recipe is Recipe => recipe !== undefined);
  }, [catalog.items, customRecipes, favoriteIds]);

  const openRecipe = useCallback(
    (recipe: Recipe) =>
      navigation.navigate('RecipeDetail', { recipeId: recipe.id }),
    [navigation],
  );

  const confirmDelete = useCallback(
    (recipe: Recipe) => {
      Alert.alert(
        'Supprimer la recette ?',
        `« ${recipe.title} » sera définitivement supprimée.`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Supprimer',
            style: 'destructive',
            onPress: () => {
              if (userId) {
                deleteCustomRecipe(userId, recipe.id);
                deletePhoto(recipe.image);
              }
            },
          },
        ],
      );
    },
    [deleteCustomRecipe, userId],
  );

  const isFavorites = segment === 'favorites';

  return (
    <AppLayout
      padded={false}
      footer={
        <Button
          title="Créer une recette"
          icon="➕"
          onPress={() => navigation.navigate('RecipeForm', {})}
        />
      }
    >
      <View
        style={{
          paddingHorizontal: theme.spacing.lg,
          paddingTop: theme.spacing.md,
        }}
      >
        <SegmentedControl
          segments={SEGMENTS}
          value={segment}
          onChange={setSegment}
        />
        {isFavorites ? null : (
          <View
            style={{
              flexDirection: 'row',
              gap: theme.spacing.sm,
              marginTop: theme.spacing.md,
            }}
          >
            <Button
              title="Exporter (JSON)"
              icon="📤"
              variant="ghost"
              compact
              disabled={transfer.busy}
              onPress={transfer.exportRecipes}
              style={{ flex: 1 }}
            />
            <Button
              title="Importer"
              icon="📥"
              variant="ghost"
              compact
              disabled={transfer.busy}
              onPress={transfer.importRecipes}
              style={{ flex: 1 }}
            />
          </View>
        )}
      </View>
      <RecipeList
        recipes={isFavorites ? favorites : customRecipes}
        status={isFavorites ? catalog.status : 'success'}
        error={catalog.error}
        onRetry={loadCatalog}
        onPressRecipe={openRecipe}
        onLongPressRecipe={isFavorites ? undefined : confirmDelete}
        favoriteIds={favoriteIds}
        emptyTitle={
          isFavorites ? 'Pas encore de favoris' : 'Aucune recette créée'
        }
        emptyMessage={
          isFavorites
            ? 'Touchez ❤️ sur une recette pour la retrouver ici.'
            : 'Créez votre première recette. Astuce : appui long sur une recette pour la supprimer.'
        }
      />
    </AppLayout>
  );
}
