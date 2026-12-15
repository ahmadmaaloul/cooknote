import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { AppText, Button } from '@/components/atoms';
import { getErrorMessage } from '@/repositories';
import { useTheme } from '@/theme';
import { getRecipeImageSource } from '@/utils/recipeImage';
import { persistPhoto } from '@/utils/photoStorage';
import { CameraCaptureModal } from './CameraCaptureModal';

export interface PhotoPickerProps {
  value: string;
  onChange: (persistedUri: string) => void;
  label?: string;
  error?: string;
}

/**
 * Organisme : choisir une photo à la caméra (VisionCamera) ou dans la galerie.
 * La photo est copiée dans le dossier de documents de l'app avant d'être renvoyée.
 */
export function PhotoPicker({
  value,
  onChange,
  label = 'Photo',
  error,
}: PhotoPickerProps) {
  const { theme } = useTheme();
  const [cameraVisible, setCameraVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = useCallback(
    async (temporaryUri: string) => {
      setSaving(true);
      try {
        onChange(await persistPhoto(temporaryUri));
      } catch (saveError) {
        Alert.alert(
          "Impossible d'enregistrer la photo",
          getErrorMessage(saveError),
        );
      } finally {
        setSaving(false);
      }
    },
    [onChange],
  );

  const pickFromGallery = useCallback(async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1600,
      maxHeight: 1600,
      selectionLimit: 1,
    });
    if (result.didCancel) {
      return;
    }
    if (result.errorCode) {
      Alert.alert(
        'Galerie indisponible',
        result.errorMessage ?? result.errorCode,
      );
      return;
    }
    const uri = result.assets?.[0]?.uri;
    if (uri) {
      await save(uri);
    }
  }, [save]);

  const handleCapture = useCallback(
    (temporaryUri: string) => {
      setCameraVisible(false);
      save(temporaryUri);
    },
    [save],
  );

  const source = value ? getRecipeImageSource(value) : null;

  return (
    <View style={styles.container}>
      <AppText variant="label" style={styles.label}>
        {label}
      </AppText>
      <View
        style={[
          styles.preview,
          {
            backgroundColor: theme.colors.surfaceAlt,
            borderRadius: theme.radius.md,
            borderColor: error ? theme.colors.danger : theme.colors.border,
          },
        ]}
      >
        {saving ? (
          <ActivityIndicator color={theme.colors.primary} />
        ) : source ? (
          <Image source={source} style={styles.image} resizeMode="cover" />
        ) : (
          <AppText tone="muted">Aucune photo</AppText>
        )}
      </View>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <View style={styles.buttons}>
        <Button
          title="Caméra"
          icon="📷"
          variant="secondary"
          compact
          onPress={() => setCameraVisible(true)}
          style={styles.flex}
        />
        <Button
          title="Galerie"
          icon="🖼️"
          variant="secondary"
          compact
          onPress={pickFromGallery}
          style={styles.flex}
        />
      </View>
      <CameraCaptureModal
        visible={cameraVisible}
        onClose={() => setCameraVisible(false)}
        onCapture={handleCapture}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { marginBottom: 6 },
  preview: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
  },
  image: { width: '100%', height: '100%' },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 10 },
  flex: { flex: 1 },
});
