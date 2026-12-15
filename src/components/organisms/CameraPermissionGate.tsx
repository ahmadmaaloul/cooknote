import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button } from '@/components/atoms';
import { useCameraAccess } from '@/hooks/useCameraAccess';
import { useTheme } from '@/theme';

export interface CameraPermissionGateProps {
  children: React.ReactNode;
  onCancel?: () => void;
}

/** Organisme : demande la permission caméra et gère le refus (message + lien vers les réglages). */
export function CameraPermissionGate({
  children,
  onCancel,
}: CameraPermissionGateProps) {
  const { theme } = useTheme();
  const { status, isGranted, isDenied, request, openSettings } =
    useCameraAccess();

  useEffect(() => {
    if (status === 'not-determined') {
      request();
    }
  }, [request, status]);

  if (isGranted) {
    return <>{children}</>;
  }

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <AppText style={styles.icon}>📷</AppText>
      <AppText variant="heading" center>
        {isDenied ? 'Accès à la caméra refusé' : 'Autorisation nécessaire'}
      </AppText>
      <AppText tone="muted" center style={styles.message}>
        {isDenied
          ? "CookNote a besoin de la caméra pour photographier vos plats et scanner les QR codes. Vous pouvez l'autoriser dans les réglages du téléphone."
          : "Autorisez l'accès à la caméra pour continuer."}
      </AppText>
      {isDenied ? (
        <Button title="Ouvrir les réglages" icon="⚙️" onPress={openSettings} />
      ) : (
        <Button title="Autoriser la caméra" onPress={request} />
      )}
      {onCancel ? (
        <Button
          title="Annuler"
          variant="ghost"
          onPress={onCancel}
          style={styles.cancel}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  icon: { fontSize: 48, lineHeight: 58, marginBottom: 8 },
  message: { marginVertical: 16 },
  cancel: { marginTop: 10 },
});
