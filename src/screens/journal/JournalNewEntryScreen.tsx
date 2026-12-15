import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { AppText, Button, IconButton } from '@/components/atoms';
import { FormField, RatingStars } from '@/components/molecules';
import { PhotoPicker, RecipePickerModal } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { useUserId } from '@/hooks/useCurrentUser';
import type { JournalScreenProps } from '@/navigation/types';
import { getErrorMessage, isRecipeNotFoundError } from '@/utils/errors';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import type { AsyncStatus, Rating, Recipe } from '@/types';
import { formatLongDate, shiftIsoDate, todayIso } from '@/utils/date';

type Props = JournalScreenProps<'JournalNewEntry'>;

export function JournalNewEntryScreen({ navigation, route }: Props) {
  const { theme } = useTheme();
  const userId = useUserId();
  const scannedRecipeId = route.params?.recipeId;
  const resolveRecipe = useRecipesStore(state => state.resolveRecipe);
  const addEntry = useJournalStore(state => state.addEntry);

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [recipeStatus, setRecipeStatus] = useState<AsyncStatus>('idle');
  const [recipeError, setRecipeError] = useState<string | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [photoUri, setPhotoUri] = useState('');
  const [date, setDate] = useState(todayIso);
  const [rating, setRating] = useState<Rating | null>(null);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Recette reçue depuis le scan QR : on la résout (catalogue ou perso).
  useEffect(() => {
    if (!scannedRecipeId) {
      return;
    }
    let cancelled = false;
    setRecipeStatus('loading');
    setRecipeError(null);
    resolveRecipe(scannedRecipeId, userId)
      .then(found => {
        if (!cancelled) {
          setRecipe(found);
          setRecipeStatus('success');
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setRecipeStatus('error');
          setRecipeError(
            isRecipeNotFoundError(error)
              ? `Recette inconnue : « ${scannedRecipeId} ».`
              : getErrorMessage(error),
          );
        }
      });
    // Nettoyage : on ignore la réponse si l'écran change de recette ou se démonte.
    return () => {
      cancelled = true;
    };
  }, [resolveRecipe, scannedRecipeId, userId]);

  const selectRecipe = useCallback((selected: Recipe) => {
    setRecipe(selected);
    setRecipeStatus('success');
    setRecipeError(null);
    setPickerVisible(false);
  }, []);

  const isFuture = date > todayIso();

  const save = useCallback(() => {
    setSubmitted(true);
    if (!userId || !recipe || !photoUri || rating === null) {
      Alert.alert(
        'Entrée incomplète',
        'Choisissez une recette, une photo et une note.',
      );
      return;
    }
    const entry = addEntry(userId, {
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      photoUri,
      date,
      rating,
      comment: comment.trim(),
    });
    navigation.replace('JournalEntryDetail', { entryId: entry.id });
  }, [addEntry, comment, date, navigation, photoUri, rating, recipe, userId]);

  return (
    <AppLayout
      scroll
      footer={
        <Button title="Enregistrer dans le carnet" icon="💾" onPress={save} />
      }
    >
      <AppText variant="label" style={styles.label}>
        Recette réalisée
      </AppText>
      <View
        style={[
          styles.recipeBox,
          {
            borderColor:
              submitted && !recipe ? theme.colors.danger : theme.colors.border,
            borderRadius: theme.radius.md,
          },
        ]}
      >
        {recipeStatus === 'loading' ? (
          <AppText tone="muted">Recherche de la recette scannée…</AppText>
        ) : recipe ? (
          <AppText variant="subheading">✅ {recipe.title}</AppText>
        ) : (
          <AppText tone="muted">Aucune recette choisie</AppText>
        )}
        {recipeError ? (
          <AppText
            tone="danger"
            style={styles.error}
            accessibilityLiveRegion="assertive"
          >
            ⚠️ {recipeError}
          </AppText>
        ) : null}
      </View>
      <View style={styles.row}>
        <Button
          title="Dans la liste"
          icon="📋"
          variant="secondary"
          compact
          onPress={() => setPickerVisible(true)}
          style={styles.flex}
        />
        <Button
          title="Scanner un QR"
          icon="🔳"
          variant="secondary"
          compact
          onPress={() => navigation.navigate('ScanQr')}
          style={styles.flex}
        />
      </View>

      <PhotoPicker
        value={photoUri}
        onChange={setPhotoUri}
        label="Photo du plat"
        error={submitted && !photoUri ? 'Ajoutez une photo.' : undefined}
      />

      <AppText variant="label" style={styles.label}>
        Date
      </AppText>
      <View
        style={[
          styles.dateRow,
          {
            backgroundColor: theme.colors.surfaceAlt,
            borderRadius: theme.radius.md,
          },
        ]}
      >
        <IconButton
          icon="◀"
          size={18}
          accessibilityLabel="Jour précédent"
          onPress={() => setDate(current => shiftIsoDate(current, -1))}
        />
        <AppText variant="subheading" style={styles.flexCenter}>
          {formatLongDate(date)}
        </AppText>
        <IconButton
          icon="▶"
          size={18}
          accessibilityLabel="Jour suivant"
          disabled={isFuture || date === todayIso()}
          onPress={() => setDate(current => shiftIsoDate(current, 1))}
        />
      </View>

      <AppText variant="label" style={styles.label}>
        Note
      </AppText>
      <RatingStars value={rating ?? 0} onChange={setRating} size={34} />
      {submitted && rating === null ? (
        <AppText variant="caption" tone="danger">
          Donnez une note de 1 à 5.
        </AppText>
      ) : null}

      <View style={styles.comment}>
        <FormField
          label="Commentaire"
          value={comment}
          onChangeText={setComment}
          multiline
          placeholder="Trop salé ? Parfait ? À refaire avec…"
          maxLength={500}
        />
      </View>

      <RecipePickerModal
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onSelect={selectRecipe}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: 6, marginTop: 4 },
  recipeBox: { borderWidth: 1, padding: 12, marginBottom: 8 },
  error: { marginTop: 6 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  flex: { flex: 1 },
  flexCenter: { flex: 1, textAlign: 'center' },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  comment: { marginTop: 16 },
});
