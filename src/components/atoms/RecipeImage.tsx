import React from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageStyle,
  type StyleProp,
} from 'react-native';
import { useTheme } from '@/theme';
import { getRecipeImageSource } from '@/utils/recipeImage';
import { AppText } from './AppText';

export interface RecipeImageProps {
  image: string;
  style?: StyleProp<ImageStyle>;
}

/** Atome image de recette (catalogue embarqué ou photo personnelle), avec repli. */
export function RecipeImage({ image, style }: RecipeImageProps) {
  const { theme } = useTheme();
  const source = getRecipeImageSource(image);
  if (!source) {
    return (
      <View
        style={[
          styles.placeholder,
          { backgroundColor: theme.colors.surfaceAlt },
          style as StyleProp<ImageStyle>,
        ]}
      >
        <AppText style={styles.emoji}>🍽️</AppText>
      </View>
    );
  }
  return (
    <Image
      source={source}
      resizeMode="cover"
      style={[styles.image, style]}
      accessibilityIgnoresInvertColors
    />
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 160 },
  placeholder: {
    width: '100%',
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 40, lineHeight: 48 },
});
