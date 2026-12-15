/** Catégories du catalogue. Ajouter une valeur ici fait échouer la compilation
 *  partout où un `Record<Category, …>` doit être complété (labels, couleurs…). */
export type Category =
  | 'petit-dejeuner'
  | 'entree'
  | 'plat'
  | 'dessert'
  | 'snack';

export type Difficulty = 'facile' | 'moyen' | 'difficile';

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  /** Nom d'un fichier du catalogue (ex. `pates-thon.jpg`) ou URI `file://` d'une photo personnelle. */
  image: string;
  ingredients: Ingredient[];
  steps: string[];
  /** Présent uniquement pour les recettes créées par un utilisateur. */
  authorId?: string;
  createdAt?: string;
}

/** Valeurs du formulaire de création / modification : tout sauf l'identifiant. */
export type RecipeFormValues = Omit<Recipe, 'id'>;

/** Mise à jour partielle d'une recette personnelle. */
export type RecipeUpdate = Partial<Omit<Recipe, 'id' | 'authorId'>>;

export interface RecipeSearchFilters {
  difficulty?: Difficulty;
  maxDurationMin?: number;
}
