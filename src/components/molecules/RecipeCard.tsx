import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Badge, RecipeImage } from '@/components/atoms';
import { CATEGORY_META, DIFFICULTY_LABELS, useTheme } from '@/theme';
import type { Recipe } from '@/types';

export interface RecipeCardProps {
  recipe: Recipe;
  onPress: (recipe: Recipe) => void;
  onLongPress?: (recipe: Recipe) => void;
  isFavorite?: boolean;
  compact?: boolean;
}

/** Molécule carte de recette : image, titre, badges et durée. */
function RecipeCardComponent({
  recipe,
  onPress,
  onLongPress,
  isFavorite = false,
  compact = false,
}: RecipeCardProps) {
  const { theme } = useTheme();
  const category = CATEGORY_META[recipe.category];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${recipe.title}, ${recipe.durationMin} minutes`}
      onPress={() => onPress(recipe)}
      onLongPress={onLongPress ? () => onLongPress(recipe) : undefined}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <RecipeImage
        image={recipe.image}
        style={compact ? styles.imageCompact : styles.image}
      />
      {isFavorite ? <AppText style={styles.favorite}>❤️</AppText> : null}
      <View style={styles.body}>
        <AppText variant="subheading" numberOfLines={2}>
          {recipe.title}
        </AppText>
        <View style={styles.badges}>
          <Badge
            label={category.label}
            icon={category.emoji}
            color={category.color}
          />
          <Badge
            label={DIFFICULTY_LABELS[recipe.difficulty]}
            color={theme.colors.textMuted}
          />
          <Badge
            label={`${recipe.durationMin} min`}
            icon="⏱"
            color={theme.colors.textMuted}
          />
        </View>
      </View>
    </Pressable>
  );
}

export const RecipeCard = memo(RecipeCardComponent);

const styles = StyleSheet.create({
  card: { borderWidth: 1, overflow: 'hidden', marginBottom: 14 },
  image: { height: 150 },
  imageCompact: { height: 110 },
  favorite: { position: 'absolute', top: 8, right: 10, fontSize: 20 },
  body: { padding: 12 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
});
