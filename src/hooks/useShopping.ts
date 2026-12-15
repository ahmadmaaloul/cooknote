import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  selectPurchasedCount,
  selectShoppingItems,
  selectTotalCount,
  useShoppingStore,
} from '@/store/useShoppingStore';
import type { ShoppingItem, ShoppingSection } from '@/types';
import {
  groupByRecipe,
  mergeIdenticalItems,
  type MergedShoppingItem,
} from '@/utils/shopping';
import { useUserId } from './useCurrentUser';

export interface ShoppingProgress {
  purchased: number;
  total: number;
}

/** Compteur « x / y articles achetés » : deux valeurs dérivées lues avec useShallow. */
export function useShoppingProgress(): ShoppingProgress {
  const userId = useUserId();
  return useShoppingStore(
    useShallow(state => ({
      purchased: selectPurchasedCount(userId)(state),
      total: selectTotalCount(userId)(state),
    })),
  );
}

/** Articles de l'utilisateur, en sections par recette et en vue fusionnée (mémoïsées). */
export function useShoppingList(): {
  items: ShoppingItem[];
  sections: ShoppingSection[];
  merged: MergedShoppingItem[];
} {
  const userId = useUserId();
  const items = useShoppingStore(selectShoppingItems(userId));
  const sections = useMemo(() => groupByRecipe(items), [items]);
  const merged = useMemo(() => mergeIdenticalItems(items), [items]);
  return { items, sections, merged };
}
