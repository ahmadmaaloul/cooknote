import React, { useCallback } from 'react';
import { FlatList, StyleSheet, type ListRenderItem } from 'react-native';
import { CategoryTile } from '@/components/molecules';
import type { Category } from '@/types';

export interface CategoryGridProps {
  categories: readonly Category[];
  onSelect: (category: Category) => void;
}

/** Organisme grille des catégories : FlatList à 2 colonnes. */
export function CategoryGrid({ categories, onSelect }: CategoryGridProps) {
  const renderItem = useCallback<ListRenderItem<Category>>(
    ({ item }) => <CategoryTile category={item} onPress={onSelect} />,
    [onSelect],
  );
  return (
    <FlatList
      data={categories}
      keyExtractor={item => item}
      renderItem={renderItem}
      numColumns={2}
      scrollEnabled={false}
      columnWrapperStyle={styles.row}
    />
  );
}

const styles = StyleSheet.create({
  row: { marginHorizontal: -6 },
});
