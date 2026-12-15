import type { Ingredient } from './recipe';

export interface ShoppingItem extends Ingredient {
  id: string;
  recipeId: string;
  recipeTitle: string;
  checked: boolean;
  addedAt: string;
}

export interface ShoppingSection {
  title: string;
  recipeId: string;
  data: ShoppingItem[];
}
