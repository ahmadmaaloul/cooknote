/** Format des QR codes CookNote : `cooknote://recipe/{id}`. */
export const RECIPE_QR_PREFIX = 'cooknote://recipe/';

export const buildRecipeQrValue = (recipeId: string): string =>
  `${RECIPE_QR_PREFIX}${recipeId}`;

/** Extrait l'identifiant d'une recette depuis le contenu d'un QR code, ou `null` si le format est inconnu. */
export function parseRecipeQrValue(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed.toLowerCase().startsWith(RECIPE_QR_PREFIX)) {
    return null;
  }
  const id = decodeURIComponent(trimmed.slice(RECIPE_QR_PREFIX.length)).replace(
    /\/+$/,
    '',
  );
  return /^[\w-]+$/.test(id) ? id : null;
}
