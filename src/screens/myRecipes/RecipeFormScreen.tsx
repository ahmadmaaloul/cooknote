import React, { useCallback, useLayoutEffect } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Button, Chip } from '@/components/atoms';
import { FormField, StateView } from '@/components/molecules';
import {
  IngredientsEditor,
  PhotoPicker,
  StepsEditor,
} from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { useUserId } from '@/hooks/useCurrentUser';
import { useRecipeForm } from '@/hooks/useRecipeForm';
import type { MyRecipesScreenProps } from '@/navigation/types';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import { CATEGORY_META, DIFFICULTY_LABELS } from '@/theme';
import type { Recipe } from '@/types';
import { CATEGORIES, DIFFICULTIES } from '@/utils/guards';

type Props = MyRecipesScreenProps<'RecipeForm'>;

export function RecipeFormScreen({ navigation, route }: Props) {
  const recipeId = route.params?.recipeId;
  const userId = useUserId();
  const customRecipes = useRecipesStore(selectCustomRecipes(userId));
  const existing = recipeId
    ? customRecipes.find(recipe => recipe.id === recipeId)
    : undefined;

  useLayoutEffect(() => {
    navigation.setOptions({
      title: recipeId ? 'Modifier la recette' : 'Nouvelle recette',
    });
  }, [navigation, recipeId]);

  if (recipeId && !existing) {
    return (
      <AppLayout>
        <StateView
          type="empty"
          icon="🤷"
          title="Recette introuvable"
          message="Elle a peut-être été supprimée."
        />
      </AppLayout>
    );
  }
  return (
    <RecipeForm
      key={existing?.id ?? 'new'}
      initial={existing}
      userId={userId}
      navigation={navigation}
    />
  );
}

interface RecipeFormProps {
  initial?: Recipe;
  userId: string | null;
  navigation: Props['navigation'];
}

function RecipeForm({ initial, userId, navigation }: RecipeFormProps) {
  const form = useRecipeForm(initial);
  const { draft, errors } = form;
  const addCustomRecipe = useRecipesStore(state => state.addCustomRecipe);
  const updateCustomRecipe = useRecipesStore(state => state.updateCustomRecipe);

  const handleSave = useCallback(() => {
    const values = form.submit();
    if (!values || !userId) {
      Alert.alert(
        'Formulaire incomplet',
        'Corrigez les champs signalés en rouge.',
      );
      return;
    }
    if (initial) {
      updateCustomRecipe(userId, initial.id, values);
      navigation.goBack();
    } else {
      const created = addCustomRecipe(userId, values);
      navigation.replace('RecipeDetail', { recipeId: created.id });
    }
  }, [addCustomRecipe, form, initial, navigation, updateCustomRecipe, userId]);

  return (
    <AppLayout
      scroll
      footer={
        <Button
          title={initial ? 'Enregistrer les modifications' : 'Créer la recette'}
          icon="💾"
          onPress={handleSave}
        />
      }
    >
      <FormField
        label="Titre"
        value={draft.title}
        onChangeText={text => form.setField('title', text)}
        error={errors.title}
        placeholder="Ex. Gratin de courgettes"
      />

      <AppText variant="label" style={styles.label}>
        Catégorie
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {CATEGORIES.map(category => (
          <Chip
            key={category}
            label={`${CATEGORY_META[category].emoji} ${CATEGORY_META[category].label}`}
            selected={draft.category === category}
            onPress={() => form.setField('category', category)}
          />
        ))}
      </ScrollView>

      <AppText variant="label" style={styles.label}>
        Difficulté
      </AppText>
      <View style={styles.wrap}>
        {DIFFICULTIES.map(difficulty => (
          <Chip
            key={difficulty}
            label={DIFFICULTY_LABELS[difficulty]}
            selected={draft.difficulty === difficulty}
            onPress={() => form.setField('difficulty', difficulty)}
          />
        ))}
      </View>

      <View style={styles.twoCols}>
        <View style={styles.col}>
          <FormField
            label="Durée (min)"
            value={draft.durationMin}
            onChangeText={text => form.setField('durationMin', text)}
            keyboardType="number-pad"
            error={errors.durationMin}
          />
        </View>
        <View style={styles.col}>
          <FormField
            label="Personnes"
            value={draft.servings}
            onChangeText={text => form.setField('servings', text)}
            keyboardType="number-pad"
            error={errors.servings}
          />
        </View>
      </View>

      <PhotoPicker
        value={draft.image}
        onChange={uri => form.setField('image', uri)}
        label="Photo du plat (facultative)"
      />

      <IngredientsEditor
        rows={draft.ingredients}
        onChangeRow={form.updateIngredient}
        onAdd={form.addIngredient}
        onRemove={form.removeIngredient}
        error={errors.ingredients}
        rowErrors={errors.ingredientRows}
      />
      <StepsEditor
        steps={draft.steps}
        onChangeStep={form.updateStep}
        onAdd={form.addStep}
        onRemove={form.removeStep}
        error={errors.steps}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  twoCols: { flexDirection: 'row', gap: 10 },
  col: { flex: 1 },
});
