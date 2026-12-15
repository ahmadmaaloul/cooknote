import { useShallow } from 'zustand/react/shallow';
import {
  selectAverageRating,
  selectCookedCount,
  selectJournalEntries,
  useJournalStore,
} from '@/store/useJournalStore';
import type { JournalEntry } from '@/types';
import { useUserId } from './useCurrentUser';

export const useJournalEntries = (): JournalEntry[] => {
  const userId = useUserId();
  return useJournalStore(selectJournalEntries(userId));
};

/** Statistiques dérivées du carnet (lecture groupée avec useShallow). */
export const useJournalStats = (): {
  averageRating: number | null;
  cookedCount: number;
} => {
  const userId = useUserId();
  return useJournalStore(
    useShallow(state => ({
      averageRating: selectAverageRating(userId)(state),
      cookedCount: selectCookedCount(userId)(state),
    })),
  );
};
