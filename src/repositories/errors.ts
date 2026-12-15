/** Levée quand aucune recette ne correspond à l'identifiant demandé. */
export class RecipeNotFoundError extends Error {
  readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Aucune recette ne correspond à l'identifiant « ${recipeId} ».`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
    Object.setPrototypeOf(this, RecipeNotFoundError.prototype);
  }
}

/** Erreur volontaire du mode développeur « Simuler des erreurs ». */
export class SimulatedNetworkError extends Error {
  constructor() {
    super('Erreur simulée : la source de données ne répond pas.');
    this.name = 'SimulatedNetworkError';
    Object.setPrototypeOf(this, SimulatedNetworkError.prototype);
  }
}

/** Le fichier de catalogue ne respecte pas le format attendu. */
export class InvalidCatalogError extends Error {
  constructor(invalidCount: number) {
    super(`${invalidCount} recette(s) du catalogue sont invalides.`);
    this.name = 'InvalidCatalogError';
    Object.setPrototypeOf(this, InvalidCatalogError.prototype);
  }
}

export const isRecipeNotFoundError = (
  error: unknown,
): error is RecipeNotFoundError => error instanceof RecipeNotFoundError;

/** Message lisible pour n'importe quelle erreur capturée. */
export const getErrorMessage = (error: unknown): string =>
  error instanceof Error
    ? error.message
    : 'Une erreur inattendue est survenue.';
