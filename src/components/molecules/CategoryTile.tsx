import React, { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppText } from '@/components/atoms';
import { CATEGORY_META, useTheme } from '@/theme';
import type { Category } from '@/types';

export interface CategoryTileProps {
  category: Category;
  onPress: (category: Category) => void;
}

/** Molécule tuile de catégorie, affichée dans la grille à 2 colonnes. */
function CategoryTileComponent({ category, onPress }: CategoryTileProps) {
  const { theme } = useTheme();
  const meta = CATEGORY_META[category];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Catégorie ${meta.label}`}
      onPress={() => onPress(category)}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: `${meta.color}22`,
          borderColor: `${meta.color}66`,
          borderRadius: theme.radius.lg,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <AppText style={styles.emoji}>{meta.emoji}</AppText>
      <AppText variant="subheading" style={{ color: meta.color }}>
        {meta.label}
      </AppText>
    </Pressable>
  );
}

export const CategoryTile = memo(CategoryTileComponent);

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 18,
    alignItems: 'center',
    margin: 6,
  },
  emoji: { fontSize: 30, lineHeight: 38, marginBottom: 4 },
});
