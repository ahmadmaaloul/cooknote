import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import { AppText, Badge, Button, RecipeImage } from '@/components/atoms';
import { ServingsStepper, StateView } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useUserId } from '@/hooks/useCurrentUser';
import { useFavoriteToggle } from '@/hooks/useFavorites';
import type { DiscoverStackParamList } from '@/navigation/types';
import { selectRecipeDetail, useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { deletePhoto } from '@/utils/photoStorage';
import { CATEGORY_META, DIFFICULTY_LABELS, useTheme } from '@/theme';
import type { Recipe } from '@/types';
import { formatQuantity, scaleIngredients } from '@/utils/scaleQuantity';

/** Même ParamList pour Découvrir et Mes recettes : `{ recipeId: string }`. */
type DetailRoute = RouteProp<DiscoverStackParamList, 'RecipeDetail'>;

const MIN_SERVINGS = 1;
const MAX_SERVINGS = 8;
const clampServings = (value: number) =>
  Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, value));

export function RecipeDetailScreen() {
  const route = useRoute<DetailRoute>();
  const navigation = useNavigation();
  const { recipeId } = route.params;
  const userId = useUserId();
  const detail = useRecipesStore(selectRecipeDetail(recipeId));
  const loadRecipe = useRecipesStore(state => state.loadRecipe);

  useEffect(() => {
    loadRecipe(recipeId, userId);
  }, [loadRecipe, recipeId, userId]);

  useEffect(() => {
    if (detail?.recipe) {
      navigation.setOptions({ title: detail.recipe.title });
    }
  }, [detail?.recipe, navigation]);

  const retry = useCallback(
    () => loadRecipe(recipeId, userId),
    [loadRecipe, recipeId, userId],
  );

  if (!detail || detail.status === 'loading' || detail.status === 'idle') {
    return (
      <AppLayout>
        <StateView type="loading" message="Chargement de la recette…" />
      </AppLayout>
    );
  }
  if (detail.status === 'error' || !detail.recipe) {
    return (
      <AppLayout>
        {detail.notFound ? (
          <StateView
            type="empty"
            icon="🤷"
            title="Recette introuvable"
            message={detail.error ?? undefined}
          />
        ) : (
          <StateView
            type="error"
            message={detail.error ?? 'Erreur inconnue.'}
            onRetry={retry}
          />
        )}
      </AppLayout>
    );
  }
  return <RecipeDetailContent recipe={detail.recipe} />;
}

function RecipeDetailContent({ recipe }: { recipe: Recipe }) {
  const { theme } = useTheme();
  const [servings, setServings] = useState(() =>
    clampServings(recipe.servings),
  );
  const category = CATEGORY_META[recipe.category];
  const { isFavorite, toggle: toggleFavorite } = useFavoriteToggle(recipe.id);
  const navigation = useNavigation();
  const userId = useUserId();
  const addFromRecipe = useShoppingStore(state => state.addFromRecipe);
  const deleteCustomRecipe = useRecipesStore(state => state.deleteCustomRecipe);
  const isOwnRecipe = userId !== null && recipe.authorId === userId;

  const editRecipe = useCallback(() => {
    navigation.navigate('Main', {
      screen: 'MyRecipesTab',
      params: { screen: 'RecipeForm', params: { recipeId: recipe.id } },
    });
  }, [navigation, recipe.id]);

  const confirmDelete = useCallback(() => {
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
              navigation.goBack();
              deleteCustomRecipe(userId, recipe.id);
              deletePhoto(recipe.image);
            }
          },
        },
      ],
    );
  }, [
    deleteCustomRecipe,
    navigation,
    recipe.id,
    recipe.image,
    recipe.title,
    userId,
  ]);

  const addToShoppingList = useCallback(() => {
    if (!userId) {
      return;
    }
    const count = addFromRecipe(userId, recipe, servings);
    Alert.alert(
      'Ajouté à la liste de courses',
      `${count} ingrédient(s) pour ${servings} personne(s).`,
      [
        { text: 'Continuer', style: 'cancel' },
        {
          text: 'Voir la liste',
          onPress: () =>
            navigation.navigate('Main', {
              screen: 'ShoppingTab',
              params: { screen: 'ShoppingList' },
            }),
        },
      ],
    );
  }, [addFromRecipe, navigation, recipe, servings, userId]);

  // Quantités recalculées à l'affichage uniquement : la recette d'origine n'est pas modifiée.
  const scaledIngredients = useMemo(
    () => scaleIngredients(recipe.ingredients, recipe.servings, servings),
    [recipe.ingredients, recipe.servings, servings],
  );

  return (
    <AppLayout scroll padded={false}>
      <RecipeImage image={recipe.image} style={styles.image} />
      <View style={{ padding: theme.spacing.lg }}>
        <AppText variant="title">{recipe.title}</AppText>
        <View style={styles.badges}>
          <Badge
            label={category.label}
            icon={category.emoji}
            color={category.color}
          />
          <Badge
            label={DIFFICULTY_LABELS[recipe.difficulty]}
            color={theme.colors.textMuted}
          />
          <Badge
            label={`${recipe.durationMin} min`}
            icon="⏱"
            color={theme.colors.textMuted}
          />
          {recipe.authorId ? (
            <Badge label="Ma recette" icon="✍️" color={theme.colors.success} />
          ) : null}
        </View>

        <View style={styles.actions}>
          <Button
            title={isFavorite ? 'Favori' : 'Ajouter aux favoris'}
            icon={isFavorite ? '❤️' : '🤍'}
            variant={isFavorite ? 'secondary' : 'ghost'}
            onPress={toggleFavorite}
            accessibilityLabel={
              isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
            }
            style={styles.flex}
          />
          <Button
            title="QR"
            icon="🔳"
            variant="ghost"
            onPress={() =>
              navigation.navigate('ShareRecipe', { recipeId: recipe.id })
            }
            accessibilityLabel="Partager la recette par QR code"
          />
        </View>
        <Button
          title="Ajouter à ma liste de courses"
          icon="🛒"
          onPress={addToShoppingList}
          style={styles.shoppingButton}
        />
        {isOwnRecipe ? (
          <View style={styles.actions}>
            <Button
              title="Modifier"
              icon="✏️"
              variant="ghost"
              compact
              onPress={editRecipe}
              style={styles.flex}
            />
            <Button
              title="Supprimer"
              icon="🗑️"
              variant="danger"
              compact
              onPress={confirmDelete}
              style={styles.flex}
            />
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <AppText variant="heading">Ingrédients</AppText>
          <ServingsStepper
            value={servings}
            onChange={setServings}
            min={MIN_SERVINGS}
            max={MAX_SERVINGS}
          />
        </View>
        {scaledIngredients.map(ingredient => (
          <View
            key={`${ingredient.name}-${ingredient.unit}`}
            style={[
              styles.ingredient,
              { borderBottomColor: theme.colors.border },
            ]}
          >
            <AppText style={styles.flex}>• {ingredient.name}</AppText>
            <AppText variant="label" tone="primary">
              {formatQuantity(ingredient.quantity)} {ingredient.unit}
            </AppText>
          </View>
        ))}

        <AppText variant="heading" style={styles.stepsTitle}>
          Étapes
        </AppText>
        {recipe.steps.map((step, index) => (
          <View key={`${index}-${step.slice(0, 12)}`} style={styles.step}>
            <View
              style={[
                styles.stepNumber,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <AppText variant="label" tone="inverse">
                {index + 1}
              </AppText>
            </View>
            <AppText style={styles.flex}>{step}</AppText>
          </View>
        ))}
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  image: { height: 230 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  shoppingButton: { marginTop: 10 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 8,
  },
  ingredient: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  flex: { flex: 1 },
  stepsTitle: { marginTop: 24, marginBottom: 12 },
  step: { flexDirection: 'row', marginBottom: 14, gap: 12 },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
