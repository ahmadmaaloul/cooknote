import { useCallback, useState } from 'react';
import type { Recipe } from '@/types';
import { createId } from '@/utils/text';
import {
  validateRecipeForm,
  type IngredientDraft,
  type RecipeFormDraft,
  type RecipeFormErrors,
  type StepDraft,
} from '@/utils/validators';

const newIngredient = (): IngredientDraft => ({
  key: createId('ing'),
  name: '',
  quantity: '',
  unit: '',
});
const newStep = (): StepDraft => ({ key: createId('step'), text: '' });

const emptyDraft = (): RecipeFormDraft => ({
  title: '',
  category: 'plat',
  difficulty: 'facile',
  durationMin: '',
  servings: '2',
  image: '',
  ingredients: [newIngredient()],
  steps: [newStep()],
});

/** Convertit une recette existante en brouillon éditable (mode modification). */
const draftFromRecipe = (recipe: Recipe): RecipeFormDraft => {
  return {
    title: recipe.title,
    category: recipe.category,
    difficulty: recipe.difficulty,
    image: recipe.image,
    authorId: recipe.authorId,
    createdAt: recipe.createdAt,
    durationMin: String(recipe.durationMin),
    servings: String(recipe.servings),
    ingredients: recipe.ingredients.map(ingredient => ({
      ...ingredient,
      key: createId('ing'),
      quantity: String(ingredient.quantity),
    })),
    steps: recipe.steps.map(text => ({ key: createId('step'), text })),
  };
};

/** Hook du formulaire contrôlé de recette : état, listes dynamiques et validation. */
export function useRecipeForm(initial?: Recipe) {
  const [draft, setDraft] = useState<RecipeFormDraft>(() =>
    initial ? draftFromRecipe(initial) : emptyDraft(),
  );
  const [errors, setErrors] = useState<RecipeFormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const setField = useCallback(
    <K extends keyof RecipeFormDraft>(field: K, value: RecipeFormDraft[K]) => {
      setDraft(current => ({ ...current, [field]: value }));
    },
    [],
  );

  const updateIngredient = useCallback(
    (key: string, patch: Partial<Omit<IngredientDraft, 'key'>>) => {
      setDraft(current => ({
        ...current,
        ingredients: current.ingredients.map(row =>
          row.key === key ? { ...row, ...patch } : row,
        ),
      }));
    },
    [],
  );

  const addIngredient = useCallback(
    () =>
      setDraft(current => ({
        ...current,
        ingredients: [...current.ingredients, newIngredient()],
      })),
    [],
  );

  const removeIngredient = useCallback(
    (key: string) =>
      setDraft(current => ({
        ...current,
        ingredients: current.ingredients.filter(row => row.key !== key),
      })),
    [],
  );

  const updateStep = useCallback((key: string, text: string) => {
    setDraft(current => ({
      ...current,
      steps: current.steps.map(step =>
        step.key === key ? { ...step, text } : step,
      ),
    }));
  }, []);

  const addStep = useCallback(
    () =>
      setDraft(current => ({
        ...current,
        steps: [...current.steps, newStep()],
      })),
    [],
  );

  const removeStep = useCallback(
    (key: string) =>
      setDraft(current => ({
        ...current,
        steps: current.steps.filter(step => step.key !== key),
      })),
    [],
  );

  /** Valide le formulaire ; renvoie les valeurs prêtes à enregistrer ou `null`. */
  const submit = useCallback(() => {
    setSubmitted(true);
    const result = validateRecipeForm(draft);
    setErrors(result.errors);
    return result.values;
  }, [draft]);

  // Après une première tentative, on revalide à chaque modification pour guider l'utilisateur.
  const liveErrors = submitted ? validateRecipeForm(draft).errors : errors;

  return {
    draft,
    errors: liveErrors,
    setField,
    updateIngredient,
    addIngredient,
    removeIngredient,
    updateStep,
    addStep,
    removeStep,
    submit,
  };
}
