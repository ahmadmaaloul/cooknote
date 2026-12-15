import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import {
  Camera,
  useCameraDevice,
  useCodeScanner,
  type Code,
} from 'react-native-vision-camera';
import { AppText, Button } from '@/components/atoms';
import { CameraPermissionGate } from '@/components/organisms';
import { useUserId } from '@/hooks/useCurrentUser';
import type { RootScreenProps } from '@/navigation/types';
import { getErrorMessage, isRecipeNotFoundError } from '@/utils/errors';
import { useRecipesStore } from '@/store/useRecipesStore';
import { parseRecipeQrValue } from '@/utils/qrCode';

type Props = RootScreenProps<'ScanQr'>;

type ScanFeedback = { kind: 'info' | 'error'; message: string };

/**
 * Écran modal de scan : lit un QR `cooknote://recipe/{id}`, vérifie que la recette existe
 * puis ouvre « Nouvelle entrée » du carnet avec cette recette.
 */
export function ScanQrScreen({ navigation }: Props) {
  return (
    <CameraPermissionGate onCancel={() => navigation.goBack()}>
      <Scanner navigation={navigation} />
    </CameraPermissionGate>
  );
}

function Scanner({ navigation }: Pick<Props, 'navigation'>) {
  const device = useCameraDevice('back');
  const isFocused = useIsFocused();
  const userId = useUserId();
  const resolveRecipe = useRecipesStore(state => state.resolveRecipe);
  const [feedback, setFeedback] = useState<ScanFeedback>({
    kind: 'info',
    message: 'Visez le QR code d’une recette CookNote.',
  });
  const busyRef = useRef(false);
  const lastValueRef = useRef<string | null>(null);

  const handleValue = useCallback(
    async (value: string) => {
      // Évite de traiter 30 fois par seconde le même code.
      if (busyRef.current || value === lastValueRef.current) {
        return;
      }
      busyRef.current = true;
      lastValueRef.current = value;
      const recipeId = parseRecipeQrValue(value);
      if (!recipeId) {
        setFeedback({
          kind: 'error',
          message:
            'Ce QR code n’est pas un code CookNote (format attendu : cooknote://recipe/…).',
        });
        busyRef.current = false;
        return;
      }
      setFeedback({
        kind: 'info',
        message: `Recherche de la recette ${recipeId}…`,
      });
      try {
        await resolveRecipe(recipeId, userId);
        navigation.goBack();
        navigation.navigate('Main', {
          screen: 'JournalTab',
          params: {
            screen: 'JournalNewEntry',
            params: { recipeId },
            merge: true,
          },
        });
      } catch (error) {
        setFeedback({
          kind: 'error',
          message: isRecipeNotFoundError(error)
            ? `Recette inconnue : aucun plat ne correspond à l’identifiant « ${recipeId} ».`
            : getErrorMessage(error),
        });
      } finally {
        busyRef.current = false;
      }
    },
    [navigation, resolveRecipe, userId],
  );

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: (codes: Code[]) => {
      const value = codes[0]?.value;
      if (value) {
        handleValue(value);
      }
    },
  });

  if (!device) {
    return (
      <View style={styles.center}>
        <AppText tone="inverse">
          Aucune caméra disponible sur cet appareil.
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isFocused}
        codeScanner={codeScanner}
      />
      <View style={styles.frame} pointerEvents="none" />
      <View
        style={[
          styles.feedback,
          feedback.kind === 'error' ? styles.feedbackError : null,
        ]}
        accessibilityLiveRegion="polite"
      >
        <AppText tone="inverse" center>
          {feedback.message}
        </AppText>
        {feedback.kind === 'error' ? (
          <Button
            title="Scanner un autre code"
            variant="secondary"
            compact
            onPress={() => {
              lastValueRef.current = null;
              setFeedback({
                kind: 'info',
                message: 'Visez le QR code d’une recette CookNote.',
              });
            }}
            style={styles.retry}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    width: 240,
    height: 240,
    borderWidth: 3,
    borderColor: '#FFFFFFCC',
    borderRadius: 24,
  },
  feedback: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#000000AA',
  },
  feedbackError: { backgroundColor: '#B71C1CDD' },
  retry: { marginTop: 10, alignSelf: 'center' },
});
