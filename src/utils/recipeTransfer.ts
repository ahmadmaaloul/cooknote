import * as RNFS from '@dr.pogodin/react-native-fs';
import {
  errorCodes,
  isErrorWithCode,
  keepLocalCopy,
  pick,
  saveDocuments,
  types,
} from '@react-native-documents/picker';
import type { Recipe } from '@/types';
import { isRecipe } from './guards';
import { toIsoDate } from './date';

export const EXPORT_FORMAT_VERSION = 1;

export interface RecipesExportFile {
  app: 'CookNote';
  version: number;
  exportedAt: string;
  recipes: Recipe[];
}

export interface ImportResult {
  recipes: Recipe[];
  invalidCount: number;
}

/** Erreur levée quand l'utilisateur annule le sélecteur de fichier. */
export class TransferCancelledError extends Error {
  constructor() {
    super('Opération annulée.');
    this.name = 'TransferCancelledError';
    Object.setPrototypeOf(this, TransferCancelledError.prototype);
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/**
 * Lit le contenu d'un fichier d'export (objet CookNote ou simple tableau)
 * et ne garde que les recettes validées par la garde de type `isRecipe`.
 */
export function parseRecipesFile(content: string): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(content);
  } catch {
    throw new Error("Le fichier n'est pas un JSON valide.");
  }
  const candidates: unknown =
    isRecord(data) && !Array.isArray(data) ? data.recipes : data;
  if (!Array.isArray(candidates)) {
    throw new Error('Le fichier ne contient pas de liste de recettes.');
  }
  const recipes = candidates.filter(isRecipe);
  return { recipes, invalidCount: candidates.length - recipes.length };
}

export const serializeRecipes = (recipes: readonly Recipe[]): string => {
  const file: RecipesExportFile = {
    app: 'CookNote',
    version: EXPORT_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    recipes: [...recipes],
  };
  return JSON.stringify(file, null, 2);
};

/** Écrit l'export dans le cache puis laisse l'utilisateur choisir où l'enregistrer. */
export async function exportRecipesToFile(
  recipes: readonly Recipe[],
): Promise<string> {
  const fileName = `cooknote-recettes-${toIsoDate(new Date())}.json`;
  const path = `${RNFS.CachesDirectoryPath}/${fileName}`;
  await RNFS.writeFile(path, serializeRecipes(recipes), 'utf8');
  try {
    const [result] = await saveDocuments({
      sourceUris: [`file://${path}`],
      mimeType: 'application/json',
      fileName,
    });
    if (result.error) {
      throw new Error(result.error);
    }
    return result.name ?? fileName;
  } catch (error) {
    if (
      isErrorWithCode(error) &&
      error.code === errorCodes.OPERATION_CANCELED
    ) {
      throw new TransferCancelledError();
    }
    throw error;
  }
}

async function withAvailableImage(recipe: Recipe): Promise<Recipe> {
  if (!recipe.image.startsWith('file://')) {
    return recipe;
  }
  const exists = await RNFS.exists(
    decodeURI(recipe.image.replace('file://', '')),
  );
  return exists ? recipe : { ...recipe, image: '' };
}

/** Ouvre le sélecteur, copie le fichier choisi localement et le valide. */
export async function importRecipesFromFile(): Promise<ImportResult> {
  try {
    const [file] = await pick({
      type: [types.json, types.plainText],
      allowMultiSelection: false,
    });
    const [copy] = await keepLocalCopy({
      files: [{ uri: file.uri, fileName: file.name ?? 'import.json' }],
      destination: 'cachesDirectory',
    });
    if (copy.status === 'error') {
      throw new Error(copy.copyError);
    }
    const content = await RNFS.readFile(
      decodeURI(copy.localUri.replace('file://', '')),
      'utf8',
    );
    const parsed = parseRecipesFile(content);
    // Les photos personnelles d'un autre téléphone n'existent pas ici : on les retire.
    const recipes = await Promise.all(parsed.recipes.map(withAvailableImage));
    return { ...parsed, recipes };
  } catch (error) {
    if (
      isErrorWithCode(error) &&
      error.code === errorCodes.OPERATION_CANCELED
    ) {
      throw new TransferCancelledError();
    }
    throw error;
  }
}
