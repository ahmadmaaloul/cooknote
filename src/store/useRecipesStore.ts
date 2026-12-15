import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  getErrorMessage,
  isRecipeNotFoundError,
  recipeRepository,
} from '@/repositories';
import type {
  AsyncStatus,
  ByUser,
  Category,
  Recipe,
  RecipeFormValues,
  RecipeSearchFilters,
} from '@/types';
import { createId } from '@/utils/text';
import { STORAGE_KEYS, zustandStorage } from './storage';

export interface RecipeListState {
  items: Recipe[];
  status: AsyncStatus;
  error: string | null;
}

export interface SearchState extends RecipeListState {
  query: string;
  filters: RecipeSearchFilters;
}

export interface RecipeDetailState {
  status: AsyncStatus;
  recipe: Recipe | null;
  error: string | null;
  notFound: boolean;
}

interface RecipesState {
  catalog: RecipeListState;
  recipeOfDay: {
    recipe: Recipe | null;
    status: AsyncStatus;
    error: string | null;
  };
  byCategory: Partial<Record<Category, RecipeListState>>;
  search: SearchState;
  details: Record<string, RecipeDetailState>;
  /** Recettes personnelles, rangées par utilisateur (persistées). */
  customRecipes: ByUser<Recipe[]>;
}

interface RecipesActions {
  loadCatalog: () => Promise<void>;
  loadRecipeOfDay: () => Promise<void>;
  loadCategory: (category: Category) => Promise<void>;
  searchRecipes: (query: string, filters: RecipeSearchFilters) => Promise<void>;
  /** Charge une recette (personnelle de l'utilisateur ou du catalogue) dans `details`. */
  loadRecipe: (id: string, userId: string | null) => Promise<void>;
  /** Résout une recette par identifiant ; lève `RecipeNotFoundError` si elle n'existe pas (scan QR). */
  resolveRecipe: (id: string, userId: string | null) => Promise<Recipe>;
  addCustomRecipe: (userId: string, values: RecipeFormValues) => Recipe;
  updateCustomRecipe: (
    userId: string,
    id: string,
    values: RecipeFormValues,
  ) => void;
  deleteCustomRecipe: (userId: string, id: string) => void;
  importCustomRecipes: (userId: string, recipes: readonly Recipe[]) => number;
  clearUserData: (userId: string) => void;
}

export type RecipesStore = RecipesState & RecipesActions;

const emptyList: RecipeListState = { items: [], status: 'idle', error: null };
/** Référence stable : un sélecteur ne doit jamais renvoyer un nouveau tableau vide. */
export const EMPTY_RECIPES: Recipe[] = [];

/** Jeton de la dernière recherche : ignore les réponses arrivées dans le désordre. */
let latestSearchToken = 0;

const findCustom = (
  state: RecipesState,
  userId: string | null,
  id: string,
): Recipe | undefined =>
  userId
    ? state.customRecipes[userId]?.find(recipe => recipe.id === id)
    : undefined;

export const useRecipesStore = create<RecipesStore>()(
  persist(
    (set, get) => ({
      catalog: emptyList,
      recipeOfDay: { recipe: null, status: 'idle', error: null },
      byCategory: {},
      search: { ...emptyList, query: '', filters: {} },
      details: {},
      customRecipes: {},

      loadCatalog: async () => {
        set(state => ({
          catalog: { ...state.catalog, status: 'loading', error: null },
        }));
        try {
          const items = await recipeRepository.getAll();
          set({ catalog: { items, status: 'success', error: null } });
        } catch (error) {
          set(state => ({
            catalog: {
              ...state.catalog,
              status: 'error',
              error: getErrorMessage(error),
            },
          }));
        }
      },

      loadRecipeOfDay: async () => {
        const currentId = get().recipeOfDay.recipe?.id;
        set(state => ({
          recipeOfDay: { ...state.recipeOfDay, status: 'loading', error: null },
        }));
        try {
          const recipe = await recipeRepository.getRandom(currentId);
          set({ recipeOfDay: { recipe, status: 'success', error: null } });
        } catch (error) {
          set(state => ({
            recipeOfDay: {
              ...state.recipeOfDay,
              status: 'error',
              error: getErrorMessage(error),
            },
          }));
        }
      },

      loadCategory: async category => {
        set(state => ({
          byCategory: {
            ...state.byCategory,
            [category]: {
              ...(state.byCategory[category] ?? emptyList),
              status: 'loading',
              error: null,
            },
          },
        }));
        try {
          const items = await recipeRepository.getByCategory(category);
          set(state => ({
            byCategory: {
              ...state.byCategory,
              [category]: { items, status: 'success', error: null },
            },
          }));
        } catch (error) {
          set(state => ({
            byCategory: {
              ...state.byCategory,
              [category]: {
                ...(state.byCategory[category] ?? emptyList),
                status: 'error',
                error: getErrorMessage(error),
              },
            },
          }));
        }
      },

      searchRecipes: async (query, filters) => {
        latestSearchToken += 1;
        const token = latestSearchToken;
        set(state => ({
          search: {
            ...state.search,
            query,
            filters,
            status: 'loading',
            error: null,
          },
        }));
        try {
          const items = await recipeRepository.search(query, filters);
          if (token === latestSearchToken) {
            set({
              search: { items, query, filters, status: 'success', error: null },
            });
          }
        } catch (error) {
          if (token === latestSearchToken) {
            set(state => ({
              search: {
                ...state.search,
                status: 'error',
                error: getErrorMessage(error),
              },
            }));
          }
        }
      },

      loadRecipe: async (id, userId) => {
        const custom = findCustom(get(), userId, id);
        if (custom) {
          set(state => ({
            details: {
              ...state.details,
              [id]: {
                status: 'success',
                recipe: custom,
                error: null,
                notFound: false,
              },
            },
          }));
          return;
        }
        set(state => ({
          details: {
            ...state.details,
            [id]: {
              status: 'loading',
              recipe: state.details[id]?.recipe ?? null,
              error: null,
              notFound: false,
            },
          },
        }));
        try {
          const recipe = await recipeRepository.getById(id);
          set(state => ({
            details: {
              ...state.details,
              [id]: { status: 'success', recipe, error: null, notFound: false },
            },
          }));
        } catch (error) {
          set(state => ({
            details: {
              ...state.details,
              [id]: {
                status: 'error',
                recipe: null,
                error: getErrorMessage(error),
                notFound: isRecipeNotFoundError(error),
              },
            },
          }));
        }
      },

      resolveRecipe: async (id, userId) => {
        const custom = findCustom(get(), userId, id);
        if (custom) {
          return custom;
        }
        // getById lève RecipeNotFoundError si l'identifiant est inconnu.
        return recipeRepository.getById(id);
      },

      addCustomRecipe: (userId, values) => {
        const recipe: Recipe = {
          ...values,
          id: createId('perso'),
          authorId: userId,
          createdAt: new Date().toISOString(),
        };
        set(state => ({
          customRecipes: {
            ...state.customRecipes,
            [userId]: [recipe, ...(state.customRecipes[userId] ?? [])],
          },
        }));
        return recipe;
      },

      updateCustomRecipe: (userId, id, values) => {
        set(state => {
          const updated = (state.customRecipes[userId] ?? []).map(recipe =>
            recipe.id === id
              ? { ...recipe, ...values, id, authorId: userId }
              : recipe,
          );
          const details = { ...state.details };
          delete details[id];
          return {
            customRecipes: { ...state.customRecipes, [userId]: updated },
            details,
          };
        });
      },

      deleteCustomRecipe: (userId, id) => {
        set(state => ({
          customRecipes: {
            ...state.customRecipes,
            [userId]: (state.customRecipes[userId] ?? []).filter(
              recipe => recipe.id !== id,
            ),
          },
        }));
      },

      importCustomRecipes: (userId, recipes) => {
        const existing = get().customRecipes[userId] ?? [];
        const existingIds = new Set(existing.map(recipe => recipe.id));
        const imported = recipes
          .filter(recipe => !existingIds.has(recipe.id))
          .map(recipe => ({
            ...recipe,
            authorId: userId,
            createdAt: recipe.createdAt ?? new Date().toISOString(),
          }));
        set(state => ({
          customRecipes: {
            ...state.customRecipes,
            [userId]: [...imported, ...existing],
          },
        }));
        return imported.length;
      },

      clearUserData: userId => {
        set(state => {
          const customRecipes = { ...state.customRecipes };
          delete customRecipes[userId];
          return { customRecipes };
        });
      },
    }),
    {
      name: STORAGE_KEYS.recipes,
      storage: zustandStorage,
      version: 1,
      // Le catalogue vient du repository à chaque lancement ; seules les recettes perso sont persistées.
      partialize: state => ({ customRecipes: state.customRecipes }),
    },
  ),
);

/* ---------- Sélecteurs ---------- */
export const selectCustomRecipes =
  (userId: string | null) =>
  (state: RecipesStore): Recipe[] =>
    (userId ? state.customRecipes[userId] : undefined) ?? EMPTY_RECIPES;

export const selectRecipeDetail =
  (id: string) =>
  (state: RecipesStore): RecipeDetailState | undefined =>
    state.details[id];
