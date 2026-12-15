import React, { useCallback } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import { AppText, Button } from '@/components/atoms';
import { RatingStars, StateView } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useUserId } from '@/hooks/useCurrentUser';
import type { JournalScreenProps } from '@/navigation/types';
import { selectJournalEntry, useJournalStore } from '@/store/useJournalStore';
import { useTheme } from '@/theme';
import { formatLongDate } from '@/utils/date';
import { deletePhoto } from '@/utils/photoStorage';

type Props = JournalScreenProps<'JournalEntryDetail'>;

export function JournalEntryDetailScreen({ navigation, route }: Props) {
  const { theme } = useTheme();
  const userId = useUserId();
  const entry = useJournalStore(
    selectJournalEntry(userId, route.params.entryId),
  );
  const deleteEntry = useJournalStore(state => state.deleteEntry);

  const confirmDelete = useCallback(() => {
    Alert.alert(
      'Supprimer cette entrée ?',
      'La photo et la note seront supprimées du carnet.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            if (userId && entry) {
              navigation.goBack();
              deleteEntry(userId, entry.id);
              deletePhoto(entry.photoUri);
            }
          },
        },
      ],
    );
  }, [deleteEntry, entry, navigation, userId]);

  if (!entry) {
    return (
      <AppLayout>
        <StateView type="empty" icon="🤷" title="Entrée introuvable" />
      </AppLayout>
    );
  }

  return (
    <AppLayout scroll padded={false}>
      <Image
        source={{ uri: entry.photoUri }}
        style={styles.photo}
        resizeMode="cover"
        accessibilityLabel={`Photo de ${entry.recipeTitle}`}
      />
      <View style={{ padding: theme.spacing.lg, gap: theme.spacing.sm }}>
        <AppText variant="title">{entry.recipeTitle}</AppText>
        <AppText tone="muted">📅 {formatLongDate(entry.date)}</AppText>
        <RatingStars value={entry.rating} size={28} />
        <AppText variant="subheading" style={styles.commentTitle}>
          Remarques
        </AppText>
        <AppText tone={entry.comment ? 'default' : 'muted'}>
          {entry.comment || 'Aucun commentaire.'}
        </AppText>
        <Button
          title="Voir la recette"
          icon="📖"
          variant="secondary"
          onPress={() =>
            navigation.navigate('DiscoverTab', {
              screen: 'RecipeDetail',
              params: { recipeId: entry.recipeId },
            })
          }
          style={styles.button}
        />
        <Button
          title="Supprimer l'entrée"
          icon="🗑️"
          variant="ghost"
          onPress={confirmDelete}
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', height: 300, backgroundColor: '#0002' },
  commentTitle: { marginTop: 12 },
  button: { marginTop: 20 },
});
