import type { Ingredient } from '@/types';

/**
 * Recalcule une quantité pour un autre nombre de personnes.
 * Ex. 200 g pour 2 personnes → 300 g pour 3 personnes.
 * Le résultat est arrondi au centième ; les entrées invalides renvoient la quantité d'origine.
 */
export function scaleQuantity(
  quantity: number,
  baseServings: number,
  targetServings: number,
): number {
  if (
    !Number.isFinite(quantity) ||
    !Number.isFinite(baseServings) ||
    !Number.isFinite(targetServings) ||
    baseServings <= 0 ||
    targetServings <= 0
  ) {
    return quantity;
  }
  const scaled = (quantity * targetServings) / baseServings;
  return Math.round(scaled * 100) / 100;
}

/** Applique `scaleQuantity` à toute une liste d'ingrédients (sans muter l'original). */
export const scaleIngredients = (
  ingredients: readonly Ingredient[],
  baseServings: number,
  targetServings: number,
): Ingredient[] =>
  ingredients.map(ingredient => ({
    ...ingredient,
    quantity: scaleQuantity(ingredient.quantity, baseServings, targetServings),
  }));

/** Affiche une quantité au format français (virgule décimale, sans zéros inutiles). */
export const formatQuantity = (quantity: number): string =>
  quantity.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
