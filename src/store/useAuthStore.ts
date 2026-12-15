import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AsyncStatus,
  LoginInput,
  PublicUser,
  RegisterInput,
  Session,
  User,
} from '@/types';
import { generateSalt, hashPassword, verifyPassword } from '@/utils/password';
import { createId } from '@/utils/text';
import {
  hasErrors,
  validateRegister,
  type FieldErrors,
} from '@/utils/validators';
import { STORAGE_KEYS, zustandStorage } from './storage';

/** Message volontairement générique : on ne révèle pas si l'email existe. */
export const INVALID_CREDENTIALS = 'Identifiants incorrects.';
export const EMAIL_ALREADY_USED = 'Cet email est déjà utilisé.';

/** Petite latence simulée pour afficher l'état « loading » (hash + accès disque). */
const AUTH_DELAY_MS = 400;
const wait = (ms: number) =>
  new Promise<void>(resolve => setTimeout(resolve, ms));

const normalizeEmail = (email: string) => email.trim().toLowerCase();

interface AuthState {
  accounts: User[];
  session: Session | null;
  status: AsyncStatus;
  error: string | null;
  fieldErrors: FieldErrors<RegisterInput>;
}

interface AuthActions {
  register: (input: RegisterInput) => Promise<boolean>;
  login: (input: LoginInput) => Promise<boolean>;
  logout: () => void;
  /** Supprime le compte courant (les autres stores nettoient leurs données via `onAccountDeleted`). */
  deleteCurrentAccount: () => string | null;
  resetStatus: () => void;
}

export type AuthStore = AuthState & AuthActions;

const startSession = (userId: string): Session => ({
  userId,
  startedAt: new Date().toISOString(),
});

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      accounts: [],
      session: null,
      status: 'idle',
      error: null,
      fieldErrors: {},

      register: async input => {
        set({ status: 'loading', error: null, fieldErrors: {} });
        await wait(AUTH_DELAY_MS);

        const fieldErrors = validateRegister(input);
        const email = normalizeEmail(input.email);
        if (
          !fieldErrors.email &&
          get().accounts.some(account => account.email === email)
        ) {
          fieldErrors.email = EMAIL_ALREADY_USED;
        }
        if (hasErrors(fieldErrors)) {
          set({
            status: 'error',
            fieldErrors,
            error:
              fieldErrors.email === EMAIL_ALREADY_USED
                ? EMAIL_ALREADY_USED
                : null,
          });
          return false;
        }

        try {
          const salt = generateSalt();
          const user: User = {
            id: createId('u'),
            name: input.name.trim(),
            email,
            salt,
            passwordHash: hashPassword(input.password, salt),
            createdAt: new Date().toISOString(),
          };
          set(state => ({
            accounts: [...state.accounts, user],
            session: startSession(user.id),
            status: 'success',
          }));
          return true;
        } catch {
          set({
            status: 'error',
            error: 'Impossible de créer le compte. Réessayez.',
          });
          return false;
        }
      },

      login: async ({ email, password }) => {
        set({ status: 'loading', error: null, fieldErrors: {} });
        await wait(AUTH_DELAY_MS);
        const account = get().accounts.find(
          item => item.email === normalizeEmail(email),
        );
        const valid =
          account !== undefined &&
          verifyPassword(password, account.salt, account.passwordHash);
        if (!account || !valid) {
          set({ status: 'error', error: INVALID_CREDENTIALS });
          return false;
        }
        set({ session: startSession(account.id), status: 'success' });
        return true;
      },

      logout: () =>
        set({ session: null, status: 'idle', error: null, fieldErrors: {} }),

      deleteCurrentAccount: () => {
        const userId = get().session?.userId ?? null;
        if (!userId) {
          return null;
        }
        set(state => ({
          accounts: state.accounts.filter(account => account.id !== userId),
          session: null,
          status: 'idle',
          error: null,
        }));
        return userId;
      },

      resetStatus: () => set({ status: 'idle', error: null, fieldErrors: {} }),
    }),
    {
      name: STORAGE_KEYS.auth,
      storage: zustandStorage,
      version: 1,
      // Seuls les comptes (hashés) et la session sont persistés, pas les états transitoires.
      partialize: state => ({
        accounts: state.accounts,
        session: state.session,
      }),
    },
  ),
);

/* ---------- Sélecteurs ---------- */

export const selectUserId = (state: AuthStore): string | null =>
  state.session?.userId ?? null;

export const selectIsAuthenticated = (state: AuthStore): boolean =>
  state.session !== null &&
  state.accounts.some(account => account.id === state.session?.userId);

export const selectCurrentUser = (state: AuthStore): PublicUser | null => {
  const account = state.accounts.find(
    item => item.id === state.session?.userId,
  );
  if (!account) {
    return null;
  }
  // On n'expose jamais le hash ni le sel aux écrans.
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    createdAt: account.createdAt,
  };
};
