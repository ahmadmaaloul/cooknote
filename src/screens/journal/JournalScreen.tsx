import React, { useCallback } from 'react';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import { AppText, Button } from '@/components/atoms';
import { RatingStars, StateView } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useJournalEntries, useJournalStats } from '@/hooks/useJournal';
import type { JournalScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme';
import type { JournalEntry } from '@/types';
import { formatLongDate } from '@/utils/date';

type Props = JournalScreenProps<'Journal'>;

export function JournalScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const entries = useJournalEntries();
  const { averageRating, cookedCount } = useJournalStats();

  const openEntry = useCallback(
    (entry: JournalEntry) =>
      navigation.navigate('JournalEntryDetail', { entryId: entry.id }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: JournalEntry }) => (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.recipeTitle}, noté ${item.rating} sur 5`}
        onPress={() => openEntry(item)}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <Image source={{ uri: item.photoUri }} style={styles.photo} />
        <View style={styles.cardBody}>
          <AppText variant="subheading" numberOfLines={1}>
            {item.recipeTitle}
          </AppText>
          <AppText variant="caption" tone="muted">
            {formatLongDate(item.date)}
          </AppText>
          <RatingStars value={item.rating} size={16} />
          {item.comment ? (
            <AppText variant="caption" numberOfLines={2}>
              {item.comment}
            </AppText>
          ) : null}
        </View>
      </Pressable>
    ),
    [openEntry, theme],
  );

  return (
    <AppLayout
      padded={false}
      footer={
        <Button
          title="Nouvelle entrée"
          icon="📸"
          onPress={() => navigation.navigate('JournalNewEntry', {})}
        />
      }
    >
      <FlatList
        data={entries}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.content, { padding: theme.spacing.lg }]}
        ListHeaderComponent={
          entries.length > 0 ? (
            <View
              style={[
                styles.stats,
                {
                  backgroundColor: theme.colors.primaryMuted,
                  borderRadius: theme.radius.md,
                },
              ]}
            >
              <AppText variant="subheading" tone="primary">
                {cookedCount} plat(s) réalisé(s)
              </AppText>
              <AppText variant="subheading" tone="primary">
                Note moyenne : {averageRating?.toLocaleString('fr-FR') ?? '–'} ★
              </AppText>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <StateView
            type="empty"
            icon="📓"
            title="Votre carnet est vide"
            message="Photographiez un plat réalisé, notez-le et ajoutez vos remarques."
          />
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    marginBottom: 14,
    flexWrap: 'wrap',
    gap: 6,
  },
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  photo: { width: 100, height: 110, backgroundColor: '#0002' },
  cardBody: { flex: 1, padding: 10, gap: 3 },
});
