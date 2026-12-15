/**
 * Utilitaires d'erreur pour l'UI : les écrans n'importent jamais le repository
 * (seul le store y accède), ils ne manipulent que les erreurs typées.
 */
export { getErrorMessage, isRecipeNotFoundError, RecipeNotFoundError } from '@/repositories/errors';
