import { useShallow } from 'zustand/react/shallow';
import {
  selectCurrentUser,
  selectUserId,
  useAuthStore,
} from '@/store/useAuthStore';
import type { PublicUser } from '@/types';

/** Utilisateur connecté (sans hash ni sel). `useShallow` évite un rendu si rien n'a changé. */
export const useCurrentUser = (): PublicUser | null =>
  useAuthStore(useShallow(selectCurrentUser));

/** Identifiant de l'utilisateur connecté, clé de séparation des données dans les stores. */
export const useUserId = (): string | null => useAuthStore(selectUserId);
