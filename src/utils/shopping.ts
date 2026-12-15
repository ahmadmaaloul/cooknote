import type { Ingredient, ShoppingItem, ShoppingSection } from '@/types';
import { normalizeText } from './text';

/** Clé d'un ingrédient : même nom (sans accents/casse) et même unité. */
export const ingredientKey = (
  ingredient: Pick<Ingredient, 'name' | 'unit'>,
): string =>
  `${normalizeText(ingredient.name)}|${normalizeText(ingredient.unit)}`;

/** Regroupe les articles par recette pour la SectionList (ordre d'ajout conservé). */
export function groupByRecipe(
  items: readonly ShoppingItem[],
): ShoppingSection[] {
  const sections = items.reduce<Map<string, ShoppingSection>>((acc, item) => {
    const section = acc.get(item.recipeId) ?? {
      title: item.recipeTitle,
      recipeId: item.recipeId,
      data: [],
    };
    section.data.push(item);
    acc.set(item.recipeId, section);
    return acc;
  }, new Map());
  return [...sections.values()];
}

/** Article fusionné : plusieurs articles identiques (nom + unité) de recettes différentes. */
export interface MergedShoppingItem extends Ingredient {
  key: string;
  itemIds: string[];
  recipeTitles: string[];
  checked: boolean;
}

/** Bonus : fusionne les ingrédients identiques de toute la liste (quantités additionnées). */
export function mergeIdenticalItems(
  items: readonly ShoppingItem[],
): MergedShoppingItem[] {
  const merged = items.reduce<Record<string, MergedShoppingItem>>(
    (acc, item) => {
      const key = ingredientKey(item);
      const existing = acc[key];
      if (existing) {
        existing.quantity =
          Math.round((existing.quantity + item.quantity) * 100) / 100;
        existing.itemIds.push(item.id);
        if (!existing.recipeTitles.includes(item.recipeTitle)) {
          existing.recipeTitles.push(item.recipeTitle);
        }
        existing.checked = existing.checked && item.checked;
      } else {
        acc[key] = {
          key,
          name: item.name,
          unit: item.unit,
          quantity: item.quantity,
          itemIds: [item.id],
          recipeTitles: [item.recipeTitle],
          checked: item.checked,
        };
      }
      return acc;
    },
    {},
  );
  return Object.values(merged).sort((a, b) =>
    a.name.localeCompare(b.name, 'fr'),
  );
}

/** Compteur « x / y articles achetés ». */
export const countPurchased = (
  items: readonly ShoppingItem[],
): { purchased: number; total: number } => ({
  purchased: items.filter(item => item.checked).length,
  total: items.length,
});
