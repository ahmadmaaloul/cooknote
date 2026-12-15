import rawCatalog from '../../assets/data/recipes.json';
import type { Category, Recipe, RecipeSearchFilters } from '@/types';
import { isRecipe } from '@/utils/guards';
import { normalizeText } from '@/utils/text';
import {
  InvalidCatalogError,
  RecipeNotFoundError,
  SimulatedNetworkError,
} from './errors';

/**
 * Seul point d'accès au catalogue JSON.
 * Les données sont locales, mais chaque fonction renvoie une Promise avec un
 * délai simulé (300 à 800 ms) : les écrans et les stores sont ainsi écrits comme
 * pour une vraie source de données (états chargement / erreur, retry…).
 */

const MIN_DELAY_MS = 300;
const MAX_DELAY_MS = 800;
/** En mode « Simuler des erreurs », une requête sur FAILURE_EVERY échoue. */
const FAILURE_EVERY = 3;

let simulateErrors = false;
let requestCounter = 0;
let catalogCache: readonly Recipe[] | null = null;

const wait = (ms: number) =>
  new Promise<void>(resolve => setTimeout(resolve, ms));

const randomDelay = () =>
  MIN_DELAY_MS + Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS));

/** Valide le JSON importé avec la garde de type `isRecipe`. */
function loadCatalog(): readonly Recipe[] {
  if (catalogCache) {
    return catalogCache;
  }
  const data: unknown = rawCatalog;
  if (!Array.isArray(data)) {
    throw new InvalidCatalogError(1);
  }
  const valid = data.filter(isRecipe);
  if (valid.length !== data.length) {
    throw new InvalidCatalogError(data.length - valid.length);
  }
  catalogCache = valid;
  return valid;
}

/** Simule la latence et, si le réglage est actif, une panne sur 3 requêtes. */
async function request<T>(producer: () => T): Promise<T> {
  await wait(randomDelay());
  requestCounter += 1;
  if (simulateErrors && requestCounter % FAILURE_EVERY === 0) {
    throw new SimulatedNetworkError();
  }
  return producer();
}

const clone = (recipe: Recipe): Recipe => ({
  ...recipe,
  ingredients: recipe.ingredients.map(ingredient => ({ ...ingredient })),
  steps: [...recipe.steps],
});

const matchesText = (recipe: Recipe, query: string): boolean => {
  if (query.length === 0) {
    return true;
  }
  const inTitle = normalizeText(recipe.title).includes(query);
  const inIngredients = recipe.ingredients.some(ingredient =>
    normalizeText(ingredient.name).includes(query),
  );
  return inTitle || inIngredients;
};

export const matchesFilters = (
  recipe: Recipe,
  filters: RecipeSearchFilters = {},
): boolean => {
  const { difficulty, maxDurationMin } = filters;
  if (difficulty && recipe.difficulty !== difficulty) {
    return false;
  }
  if (maxDurationMin !== undefined && recipe.durationMin > maxDurationMin) {
    return false;
  }
  return true;
};

export const recipeRepository = {
  getAll(): Promise<Recipe[]> {
    return request(() => loadCatalog().map(clone));
  },

  getById(id: string): Promise<Recipe> {
    return request(() => {
      const recipe = loadCatalog().find(item => item.id === id);
      if (!recipe) {
        throw new RecipeNotFoundError(id);
      }
      return clone(recipe);
    });
  },

  getByCategory(category: Category): Promise<Recipe[]> {
    return request(() =>
      loadCatalog()
        .filter(recipe => recipe.category === category)
        .map(clone)
        .sort((a, b) => a.title.localeCompare(b.title, 'fr')),
    );
  },

  /** Recherche sur le titre et les ingrédients, avec filtres optionnels. */
  search(text: string, filters: RecipeSearchFilters = {}): Promise<Recipe[]> {
    const query = normalizeText(text);
    return request(() =>
      loadCatalog()
        .filter(
          recipe =>
            matchesText(recipe, query) && matchesFilters(recipe, filters),
        )
        .map(clone)
        .sort((a, b) => a.durationMin - b.durationMin),
    );
  },

  /** Tire une recette au hasard, différente de `excludeId` si possible. */
  getRandom(excludeId?: string): Promise<Recipe> {
    return request(() => {
      const catalog = loadCatalog();
      const pool =
        catalog.length > 1
          ? catalog.filter(recipe => recipe.id !== excludeId)
          : catalog;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      if (!picked) {
        throw new RecipeNotFoundError('random');
      }
      return clone(picked);
    });
  },

  /** Réglage de développement « Simuler des erreurs » (piloté depuis le Profil). */
  setSimulateErrors(enabled: boolean): void {
    simulateErrors = enabled;
    requestCounter = 0;
  },

  isSimulatingErrors(): boolean {
    return simulateErrors;
  },
};

export type RecipeRepository = typeof recipeRepository;
