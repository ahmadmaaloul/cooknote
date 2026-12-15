import { useCallback } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { deletePhoto } from '@/utils/photoStorage';

/** Déconnexion et suppression du compte (bonus) avec toutes ses données. */
export function useAccountActions() {
  const logout = useAuthStore(state => state.logout);

  const deleteAccount = useCallback(async () => {
    const userId = useAuthStore.getState().session?.userId;
    if (!userId) {
      return;
    }
    // Photos copiées par l'app pour ce compte (carnet + recettes perso).
    const photos = [
      ...(useJournalStore.getState().byUser[userId] ?? []).map(
        entry => entry.photoUri,
      ),
      ...(useRecipesStore.getState().customRecipes[userId] ?? []).map(
        recipe => recipe.image,
      ),
    ];
    useFavoritesStore.getState().clearUserData(userId);
    useShoppingStore.getState().clearUserData(userId);
    useJournalStore.getState().clearUserData(userId);
    useRecipesStore.getState().clearUserData(userId);
    useAuthStore.getState().deleteCurrentAccount();
    await Promise.all(
      photos.map(uri => deletePhoto(uri).catch(() => undefined)),
    );
  }, []);

  return { logout, deleteAccount };
}
