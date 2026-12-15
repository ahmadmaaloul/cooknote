import type { Category, Difficulty, Ingredient, Recipe } from '@/types';

export const CATEGORIES: readonly Category[] = [
  'petit-dejeuner',
  'entree',
  'plat',
  'dessert',
  'snack',
];

export const DIFFICULTIES: readonly Difficulty[] = [
  'facile',
  'moyen',
  'difficile',
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isPositiveNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

export const isCategory = (value: unknown): value is Category =>
  typeof value === 'string' &&
  (CATEGORIES as readonly string[]).includes(value);

export const isDifficulty = (value: unknown): value is Difficulty =>
  typeof value === 'string' &&
  (DIFFICULTIES as readonly string[]).includes(value);

export const isIngredient = (value: unknown): value is Ingredient =>
  isRecord(value) &&
  isNonEmptyString(value.name) &&
  isPositiveNumber(value.quantity) &&
  typeof value.unit === 'string';

/**
 * Garde de type : vérifie à l'exécution qu'une valeur inconnue (JSON importé,
 * fichier d'import…) respecte la forme d'une `Recipe`.
 */
export function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isCategory(value.category) &&
    isDifficulty(value.difficulty) &&
    isPositiveNumber(value.durationMin) &&
    isPositiveNumber(value.servings) &&
    typeof value.image === 'string' &&
    Array.isArray(value.ingredients) &&
    value.ingredients.length > 0 &&
    value.ingredients.every(isIngredient) &&
    Array.isArray(value.steps) &&
    value.steps.length > 0 &&
    value.steps.every(isNonEmptyString) &&
    (value.authorId === undefined || typeof value.authorId === 'string')
  );
}

/** Garde de type pour une liste de recettes. */
export const isRecipeArray = (value: unknown): value is Recipe[] =>
  Array.isArray(value) && value.every(isRecipe);
