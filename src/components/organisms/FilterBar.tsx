import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Chip } from '@/components/atoms';
import { DIFFICULTY_LABELS } from '@/theme';
import type { Difficulty, RecipeSearchFilters } from '@/types';
import { DIFFICULTIES } from '@/utils/guards';

const DURATIONS: readonly number[] = [15, 30, 45, 60];

export interface FilterBarProps {
  filters: RecipeSearchFilters;
  onChange: (filters: RecipeSearchFilters) => void;
}

/** Organisme filtres : difficulté et durée maximale. */
export function FilterBar({ filters, onChange }: FilterBarProps) {
  const toggleDifficulty = (difficulty: Difficulty) =>
    onChange({
      ...filters,
      difficulty: filters.difficulty === difficulty ? undefined : difficulty,
    });

  const toggleDuration = (minutes: number) =>
    onChange({
      ...filters,
      maxDurationMin: filters.maxDurationMin === minutes ? undefined : minutes,
    });

  return (
    <View>
      <AppText variant="label" tone="muted" style={styles.label}>
        Difficulté
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {DIFFICULTIES.map(difficulty => (
          <Chip
            key={difficulty}
            label={DIFFICULTY_LABELS[difficulty]}
            selected={filters.difficulty === difficulty}
            onPress={() => toggleDifficulty(difficulty)}
          />
        ))}
      </ScrollView>
      <AppText variant="label" tone="muted" style={styles.label}>
        Durée maximale
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {DURATIONS.map(minutes => (
          <Chip
            key={minutes}
            label={`≤ ${minutes} min`}
            selected={filters.maxDurationMin === minutes}
            onPress={() => toggleDuration(minutes)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { marginTop: 8, marginBottom: 6 },
});
