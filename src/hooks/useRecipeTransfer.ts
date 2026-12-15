import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { getErrorMessage } from '@/repositories';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import {
  exportRecipesToFile,
  importRecipesFromFile,
  TransferCancelledError,
} from '@/utils/recipeTransfer';
import { useUserId } from './useCurrentUser';

/** Bonus : export / import des recettes personnelles en fichier JSON. */
export function useRecipeTransfer() {
  const userId = useUserId();
  const customRecipes = useRecipesStore(selectCustomRecipes(userId));
  const importCustomRecipes = useRecipesStore(
    state => state.importCustomRecipes,
  );
  const [busy, setBusy] = useState(false);

  const exportRecipes = useCallback(async () => {
    if (customRecipes.length === 0) {
      Alert.alert('Rien à exporter', "Vous n'avez pas encore créé de recette.");
      return;
    }
    setBusy(true);
    try {
      const name = await exportRecipesToFile(customRecipes);
      Alert.alert(
        'Export réussi',
        `${customRecipes.length} recette(s) enregistrée(s) dans « ${name} ».`,
      );
    } catch (error) {
      if (!(error instanceof TransferCancelledError)) {
        Alert.alert('Export impossible', getErrorMessage(error));
      }
    } finally {
      setBusy(false);
    }
  }, [customRecipes]);

  const importRecipes = useCallback(async () => {
    if (!userId) {
      return;
    }
    setBusy(true);
    try {
      const { recipes, invalidCount } = await importRecipesFromFile();
      const added = importCustomRecipes(userId, recipes);
      const skipped = recipes.length - added;
      Alert.alert(
        'Import terminé',
        [
          `${added} recette(s) importée(s).`,
          skipped > 0 ? `${skipped} déjà présente(s).` : '',
          invalidCount > 0 ? `${invalidCount} invalide(s) ignorée(s).` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      );
    } catch (error) {
      if (!(error instanceof TransferCancelledError)) {
        Alert.alert('Import impossible', getErrorMessage(error));
      }
    } finally {
      setBusy(false);
    }
  }, [importCustomRecipes, userId]);

  return { busy, exportRecipes, importRecipes };
}
