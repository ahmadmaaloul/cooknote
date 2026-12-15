import type { Ingredient, RecipeFormValues, RegisterInput } from '@/types';
import { isCategory, isDifficulty } from './guards';

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export const PASSWORD_MIN_LENGTH = 8;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateName = (name: string): string | undefined =>
  name.trim().length < 2
    ? 'Le nom doit contenir au moins 2 caractères.'
    : undefined;

export const validateEmail = (email: string): string | undefined => {
  if (email.trim().length === 0) {
    return "L'email est obligatoire.";
  }
  return EMAIL_REGEX.test(email.trim())
    ? undefined
    : "Le format de l'email est invalide.";
};

export const validatePassword = (password: string): string | undefined =>
  password.length < PASSWORD_MIN_LENGTH
    ? `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`
    : undefined;

export const validatePasswordConfirmation = (
  password: string,
  confirmation: string,
): string | undefined => {
  if (confirmation.length === 0) {
    return 'Veuillez confirmer le mot de passe.';
  }
  return password === confirmation
    ? undefined
    : 'Les mots de passe ne correspondent pas.';
};

/** Validation champ par champ du formulaire d'inscription. */
export function validateRegister(
  input: RegisterInput,
): FieldErrors<RegisterInput> {
  const errors: FieldErrors<RegisterInput> = {
    name: validateName(input.name),
    email: validateEmail(input.email),
    password: validatePassword(input.password),
    confirmPassword: validatePasswordConfirmation(
      input.password,
      input.confirmPassword,
    ),
  };
  return removeEmpty(errors);
}

export const hasErrors = <T>(errors: FieldErrors<T>): boolean =>
  Object.keys(errors).length > 0;

function removeEmpty<T>(errors: FieldErrors<T>): FieldErrors<T> {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => typeof message === 'string'),
  ) as FieldErrors<T>;
}

/* ---------- Formulaire recette ---------- */

/** Ligne d'ingrédient en cours de saisie (la quantité est encore du texte). */
export type IngredientDraft = Omit<Ingredient, 'quantity'> & {
  key: string;
  quantity: string;
};
export type StepDraft = { key: string; text: string };

/** Brouillon du formulaire : `Omit<Recipe, 'id'>` dont les nombres sont encore saisis en texte. */
export type RecipeFormDraft = Omit<
  RecipeFormValues,
  'ingredients' | 'steps' | 'durationMin' | 'servings'
> & {
  durationMin: string;
  servings: string;
  ingredients: IngredientDraft[];
  steps: StepDraft[];
};

export interface RecipeFormErrors {
  title?: string;
  category?: string;
  difficulty?: string;
  durationMin?: string;
  servings?: string;
  ingredients?: string;
  steps?: string;
  /** Erreurs par ligne d'ingrédient, indexées par `key`. */
  ingredientRows?: Record<string, string>;
}

/** Convertit un texte saisi en nombre (accepte la virgule décimale). */
export const parseNumber = (value: string): number => {
  const normalized = value.trim().replace(',', '.');
  if (normalized.length === 0) {
    return Number.NaN;
  }
  return Number(normalized);
};

export const isPositiveNumberText = (value: string): boolean => {
  const parsed = parseNumber(value);
  return Number.isFinite(parsed) && parsed > 0;
};

export interface RecipeFormValidation {
  errors: RecipeFormErrors;
  values: RecipeFormValues | null;
}

/**
 * Valide le brouillon et, s'il est correct, renvoie des `RecipeFormValues`
 * (= `Omit<Recipe, 'id'>`) prêtes à être enregistrées.
 * Règles : au moins 1 ingrédient et 1 étape, quantités numériques > 0.
 */
export function validateRecipeForm(
  draft: RecipeFormDraft,
): RecipeFormValidation {
  const errors: RecipeFormErrors = {};

  if (draft.title.trim().length < 3) {
    errors.title = 'Le titre doit contenir au moins 3 caractères.';
  }
  if (!isCategory(draft.category)) {
    errors.category = 'Choisissez une catégorie.';
  }
  if (!isDifficulty(draft.difficulty)) {
    errors.difficulty = 'Choisissez une difficulté.';
  }
  if (
    !isPositiveNumberText(draft.durationMin) ||
    !Number.isInteger(parseNumber(draft.durationMin))
  ) {
    errors.durationMin = 'La durée doit être un nombre entier de minutes > 0.';
  }
  const servings = parseNumber(draft.servings);
  if (!Number.isInteger(servings) || servings < 1 || servings > 20) {
    errors.servings = 'Le nombre de personnes doit être compris entre 1 et 20.';
  }

  const filledIngredients = draft.ingredients.filter(
    row => row.name.trim().length > 0 || row.quantity.trim().length > 0,
  );
  if (filledIngredients.length === 0) {
    errors.ingredients = 'Ajoutez au moins 1 ingrédient.';
  }
  const ingredientRows: Record<string, string> = {};
  filledIngredients.forEach(row => {
    if (row.name.trim().length === 0) {
      ingredientRows[row.key] = "Le nom de l'ingrédient est obligatoire.";
    } else if (!isPositiveNumberText(row.quantity)) {
      ingredientRows[row.key] = 'La quantité doit être un nombre > 0.';
    }
  });
  if (Object.keys(ingredientRows).length > 0) {
    errors.ingredientRows = ingredientRows;
  }

  const filledSteps = draft.steps.filter(step => step.text.trim().length > 0);
  if (filledSteps.length === 0) {
    errors.steps = 'Ajoutez au moins 1 étape.';
  }

  if (Object.keys(errors).length > 0) {
    return { errors, values: null };
  }

  const values: RecipeFormValues = {
    title: draft.title.trim(),
    category: draft.category,
    difficulty: draft.difficulty,
    durationMin: parseNumber(draft.durationMin),
    servings,
    image: draft.image,
    ingredients: filledIngredients.map(row => ({
      name: row.name.trim(),
      quantity: parseNumber(row.quantity),
      unit: row.unit.trim(),
    })),
    steps: filledSteps.map(step => step.text.trim()),
    authorId: draft.authorId,
    createdAt: draft.createdAt,
  };
  return { errors: {}, values };
}
