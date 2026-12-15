import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ByUser, JournalEntry, JournalEntryInput } from '@/types';
import { createId } from '@/utils/text';
import { STORAGE_KEYS, zustandStorage } from './storage';

interface JournalState {
  byUser: ByUser<JournalEntry[]>;
}

interface JournalActions {
  addEntry: (userId: string, input: JournalEntryInput) => JournalEntry;
  deleteEntry: (userId: string, entryId: string) => JournalEntry | undefined;
  clearUserData: (userId: string) => void;
}

export type JournalStore = JournalState & JournalActions;

export const EMPTY_JOURNAL: JournalEntry[] = [];

const byDateDesc = (a: JournalEntry, b: JournalEntry) =>
  b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);

export const useJournalStore = create<JournalStore>()(
  persist(
    (set, get) => ({
      byUser: {},

      addEntry: (userId, input) => {
        const entry: JournalEntry = {
          ...input,
          id: createId('entry'),
          createdAt: new Date().toISOString(),
        };
        set(state => ({
          byUser: {
            ...state.byUser,
            [userId]: [entry, ...(state.byUser[userId] ?? [])].sort(byDateDesc),
          },
        }));
        return entry;
      },

      deleteEntry: (userId, entryId) => {
        const entry = get().byUser[userId]?.find(item => item.id === entryId);
        set(state => ({
          byUser: {
            ...state.byUser,
            [userId]: (state.byUser[userId] ?? []).filter(
              item => item.id !== entryId,
            ),
          },
        }));
        return entry;
      },

      clearUserData: userId =>
        set(state => {
          const byUser = { ...state.byUser };
          delete byUser[userId];
          return { byUser };
        }),
    }),
    { name: STORAGE_KEYS.journal, storage: zustandStorage, version: 1 },
  ),
);

/* ---------- Sélecteurs ---------- */
export const selectJournalEntries =
  (userId: string | null) =>
  (state: JournalStore): JournalEntry[] =>
    (userId ? state.byUser[userId] : undefined) ?? EMPTY_JOURNAL;

export const selectJournalEntry =
  (userId: string | null, entryId: string) =>
  (state: JournalStore): JournalEntry | undefined =>
    selectJournalEntries(userId)(state).find(entry => entry.id === entryId);

/** Valeur dérivée : note moyenne (arrondie au dixième), `null` si le carnet est vide. */
export const selectAverageRating =
  (userId: string | null) =>
  (state: JournalStore): number | null => {
    const entries = selectJournalEntries(userId)(state);
    if (entries.length === 0) {
      return null;
    }
    const sum = entries.reduce((total, entry) => total + entry.rating, 0);
    return Math.round((sum / entries.length) * 10) / 10;
  };

/** Valeur dérivée : nombre de plats réalisés. */
export const selectCookedCount =
  (userId: string | null) =>
  (state: JournalStore): number =>
    selectJournalEntries(userId)(state).length;
