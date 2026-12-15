import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms';
import { useTheme } from '@/theme';
import type { Rating } from '@/types';

const VALUES: readonly Rating[] = [1, 2, 3, 4, 5];

export interface RatingStarsProps {
  value: number;
  onChange?: (value: Rating) => void;
  size?: number;
}

/** Molécule note de 1 à 5 étoiles, en lecture seule ou modifiable. */
export function RatingStars({ value, onChange, size = 22 }: RatingStarsProps) {
  const { theme } = useTheme();
  return (
    <View
      style={styles.row}
      accessibilityRole={onChange ? 'adjustable' : 'text'}
      accessibilityLabel={`Note : ${value} sur 5`}
    >
      {VALUES.map(star => {
        const filled = star <= Math.round(value);
        const glyph = (
          <AppText
            style={{
              fontSize: size,
              lineHeight: size + 6,
              color: filled ? theme.colors.star : theme.colors.border,
            }}
          >
            {filled ? '★' : '☆'}
          </AppText>
        );
        return onChange ? (
          <Pressable
            key={star}
            onPress={() => onChange(star)}
            hitSlop={6}
            accessibilityLabel={`${star} étoile${star > 1 ? 's' : ''}`}
          >
            {glyph}
          </Pressable>
        ) : (
          <View key={star}>{glyph}</View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
