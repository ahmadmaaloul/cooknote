import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, RecipeImage } from '@/components/atoms';
import { SearchBar, StateView } from '@/components/molecules';
import { useAllRecipes } from '@/hooks/useAllRecipes';
import { useTheme } from '@/theme';
import type { Recipe } from '@/types';
import { normalizeText } from '@/utils/text';
import { Header } from './Header';

export interface RecipePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (recipe: Recipe) => void;
}

/** Organisme : `Modal` listant les recettes (catalogue + perso) pour en choisir une. */
export function RecipePickerModal({
  visible,
  onClose,
  onSelect,
}: RecipePickerModalProps) {
  const { theme } = useTheme();
  const { recipes, status, error, reload } = useAllRecipes();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const normalized = normalizeText(query);
    return normalized
      ? recipes.filter(recipe =>
          normalizeText(recipe.title).includes(normalized),
        )
      : recipes;
  }, [query, recipes]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="pageSheet"
    >
      <SafeAreaView
        style={[styles.root, { backgroundColor: theme.colors.background }]}
        edges={['top', 'bottom']}
      >
        <Header
          title="Choisir une recette"
          actions={[
            { icon: '✕', accessibilityLabel: 'Fermer', onPress: onClose },
          ]}
        />
        <View style={{ padding: theme.spacing.lg, paddingBottom: 0 }}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Filtrer par titre…"
          />
        </View>
        {status === 'error' ? (
          <StateView type="error" message={error ?? ''} onRetry={reload} />
        ) : status !== 'success' && recipes.length === 0 ? (
          <StateView type="loading" />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={item => item.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: theme.spacing.lg }}
            ListEmptyComponent={
              <StateView type="empty" title="Aucune recette" />
            }
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                onPress={() => onSelect(item)}
                style={({ pressed }) => [
                  styles.row,
                  {
                    borderBottomColor: theme.colors.border,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <RecipeImage image={item.image} style={styles.thumb} />
                <View style={styles.texts}>
                  <AppText variant="subheading">{item.title}</AppText>
                  <AppText variant="caption" tone="muted">
                    {item.authorId ? 'Ma recette · ' : ''}
                    {item.durationMin} min
                  </AppText>
                </View>
              </Pressable>
            )}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  thumb: { width: 56, height: 56, borderRadius: 10 },
  texts: { flex: 1 },
});
