import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ByUser, Recipe, ShoppingItem } from '@/types';
import { scaleIngredients } from '@/utils/scaleQuantity';
import { countPurchased, ingredientKey } from '@/utils/shopping';
import { createId } from '@/utils/text';
import { STORAGE_KEYS, zustandStorage } from './storage';

interface ShoppingState {
  byUser: ByUser<ShoppingItem[]>;
}

interface ShoppingActions {
  /** Ajoute les ingrédients d'une recette pour `servings` personnes.
   *  Si la recette est déjà dans la liste, les ingrédients identiques sont fusionnés. */
  addFromRecipe: (userId: string, recipe: Recipe, servings: number) => number;
  toggleItem: (userId: string, itemId: string) => void;
  setItemsChecked: (
    userId: string,
    itemIds: readonly string[],
    checked: boolean,
  ) => void;
  removeChecked: (userId: string) => void;
  clearAll: (userId: string) => void;
  clearUserData: (userId: string) => void;
}

export type ShoppingStore = ShoppingState & ShoppingActions;

export const EMPTY_SHOPPING: ShoppingItem[] = [];

const updateUserItems = (
  state: ShoppingState,
  userId: string,
  update: (items: ShoppingItem[]) => ShoppingItem[],
) => ({
  byUser: { ...state.byUser, [userId]: update(state.byUser[userId] ?? []) },
});

export const useShoppingStore = create<ShoppingStore>()(
  persist(
    set => ({
      byUser: {},

      addFromRecipe: (userId, recipe, servings) => {
        const scaled = scaleIngredients(
          recipe.ingredients,
          recipe.servings,
          servings,
        );
        const now = new Date().toISOString();
        set(state =>
          updateUserItems(state, userId, items => {
            const next = [...items];
            scaled.forEach(ingredient => {
              const sameIndex = next.findIndex(
                item =>
                  item.recipeId === recipe.id &&
                  ingredientKey(item) === ingredientKey(ingredient),
              );
              const same = sameIndex >= 0 ? next[sameIndex] : undefined;
              if (same) {
                next[sameIndex] = {
                  ...same,
                  quantity:
                    Math.round((same.quantity + ingredient.quantity) * 100) /
                    100,
                  checked: false,
                };
              } else {
                next.push({
                  ...ingredient,
                  id: createId('item'),
                  recipeId: recipe.id,
                  recipeTitle: recipe.title,
                  checked: false,
                  addedAt: now,
                });
              }
            });
            return next;
          }),
        );
        return scaled.length;
      },

      toggleItem: (userId, itemId) =>
        set(state =>
          updateUserItems(state, userId, items =>
            items.map(item =>
              item.id === itemId ? { ...item, checked: !item.checked } : item,
            ),
          ),
        ),

      setItemsChecked: (userId, itemIds, checked) =>
        set(state =>
          updateUserItems(state, userId, items =>
            items.map(item =>
              itemIds.includes(item.id) ? { ...item, checked } : item,
            ),
          ),
        ),

      removeChecked: userId =>
        set(state =>
          updateUserItems(state, userId, items =>
            items.filter(item => !item.checked),
          ),
        ),

      clearAll: userId =>
        set(state => updateUserItems(state, userId, () => [])),

      clearUserData: userId =>
        set(state => {
          const byUser = { ...state.byUser };
          delete byUser[userId];
          return { byUser };
        }),
    }),
    { name: STORAGE_KEYS.shopping, storage: zustandStorage, version: 1 },
  ),
);

/* ---------- Sélecteurs ---------- */
export const selectShoppingItems =
  (userId: string | null) =>
  (state: ShoppingStore): ShoppingItem[] =>
    (userId ? state.byUser[userId] : undefined) ?? EMPTY_SHOPPING;

/** Valeur dérivée : nombre d'articles cochés (à lire avec un sélecteur primitif). */
export const selectPurchasedCount =
  (userId: string | null) =>
  (state: ShoppingStore): number =>
    countPurchased(selectShoppingItems(userId)(state)).purchased;

/** Valeur dérivée : nombre total d'articles. */
export const selectTotalCount =
  (userId: string | null) =>
  (state: ShoppingStore): number =>
    selectShoppingItems(userId)(state).length;
