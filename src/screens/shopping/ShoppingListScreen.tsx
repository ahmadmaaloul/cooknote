import React, { useCallback, useState } from 'react';
import { Alert, FlatList, SectionList, StyleSheet, View } from 'react-native';
import { AppText, Button } from '@/components/atoms';
import {
  SegmentedControl,
  ShoppingItemRow,
  StateView,
} from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useUserId } from '@/hooks/useCurrentUser';
import { useShoppingList, useShoppingProgress } from '@/hooks/useShopping';
import type { ShoppingScreenProps } from '@/navigation/types';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useTheme } from '@/theme';
import type { ShoppingItem, ShoppingSection } from '@/types';
import type { MergedShoppingItem } from '@/utils/shopping';

type Props = ShoppingScreenProps<'ShoppingList'>;
type ViewMode = 'byRecipe' | 'merged';

const VIEW_SEGMENTS = [
  { value: 'byRecipe', label: 'Par recette' },
  { value: 'merged', label: 'Fusionnée' },
] as const;

export function ShoppingListScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const userId = useUserId();
  const { items, sections, merged } = useShoppingList();
  const { purchased, total } = useShoppingProgress();
  const toggleItem = useShoppingStore(state => state.toggleItem);
  const setItemsChecked = useShoppingStore(state => state.setItemsChecked);
  const removeChecked = useShoppingStore(state => state.removeChecked);
  const clearAll = useShoppingStore(state => state.clearAll);
  const [mode, setMode] = useState<ViewMode>('byRecipe');

  const onToggle = useCallback(
    (itemId: string) => userId && toggleItem(userId, itemId),
    [toggleItem, userId],
  );

  const confirmClearAll = useCallback(() => {
    Alert.alert(
      'Tout vider ?',
      'Tous les articles de la liste seront supprimés.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Tout vider',
          style: 'destructive',
          onPress: () => userId && clearAll(userId),
        },
      ],
    );
  }, [clearAll, userId]);

  const renderItem = useCallback(
    ({ item }: { item: ShoppingItem }) => (
      <ShoppingItemRow
        name={item.name}
        quantity={item.quantity}
        unit={item.unit}
        checked={item.checked}
        onToggle={() => onToggle(item.id)}
      />
    ),
    [onToggle],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: ShoppingSection }) => (
      <View
        style={[
          styles.sectionHeader,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <AppText variant="subheading" tone="primary">
          🍽️ {section.title}
        </AppText>
      </View>
    ),
    [theme.colors.background],
  );

  const renderMergedItem = useCallback(
    ({ item }: { item: MergedShoppingItem }) => (
      <ShoppingItemRow
        name={item.name}
        quantity={item.quantity}
        unit={item.unit}
        checked={item.checked}
        detail={item.recipeTitles.join(' · ')}
        onToggle={() =>
          userId && setItemsChecked(userId, item.itemIds, !item.checked)
        }
      />
    ),
    [setItemsChecked, userId],
  );

  if (items.length === 0) {
    return (
      <AppLayout>
        <StateView
          type="empty"
          icon="🛒"
          title="Votre liste de courses est vide"
          message="Ouvrez une recette et touchez « Ajouter à ma liste de courses »."
          actionLabel="Découvrir des recettes"
          onAction={() =>
            navigation.navigate('DiscoverTab', { screen: 'Discover' })
          }
        />
      </AppLayout>
    );
  }

  const progress = total === 0 ? 0 : purchased / total;

  return (
    <AppLayout
      padded={false}
      footer={
        <View style={styles.footer}>
          <Button
            title="Supprimer les cochés"
            variant="secondary"
            compact
            disabled={purchased === 0}
            onPress={() => userId && removeChecked(userId)}
            style={styles.flex}
          />
          <Button
            title="Tout vider"
            variant="ghost"
            compact
            onPress={confirmClearAll}
            style={styles.flex}
          />
        </View>
      }
    >
      <View
        style={{ padding: theme.spacing.lg, paddingBottom: theme.spacing.sm }}
      >
        <AppText variant="subheading" accessibilityLiveRegion="polite">
          {purchased} / {total} articles achetés
        </AppText>
        <View
          style={[
            styles.progressTrack,
            { backgroundColor: theme.colors.surfaceAlt },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: theme.colors.success,
                width: `${Math.round(progress * 100)}%`,
              },
            ]}
          />
        </View>
        <SegmentedControl
          segments={VIEW_SEGMENTS}
          value={mode}
          onChange={setMode}
        />
      </View>
      {mode === 'byRecipe' ? (
        <SectionList
          sections={sections}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          stickySectionHeadersEnabled
          contentContainerStyle={{
            paddingHorizontal: theme.spacing.lg,
            paddingBottom: theme.spacing.xl,
          }}
        />
      ) : (
        <FlatList
          data={merged}
          keyExtractor={item => item.key}
          renderItem={renderMergedItem}
          contentContainerStyle={{
            paddingHorizontal: theme.spacing.lg,
            paddingBottom: theme.spacing.xl,
          }}
        />
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  sectionHeader: { paddingTop: 16, paddingBottom: 6 },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 8,
    marginBottom: 14,
  },
  progressFill: { height: '100%' },
  footer: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
});
