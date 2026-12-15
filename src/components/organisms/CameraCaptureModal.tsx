import React, { useCallback, useRef, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { AppText, IconButton } from '@/components/atoms';
import { getErrorMessage } from '@/utils/errors';
import { CameraPermissionGate } from './CameraPermissionGate';

export interface CameraCaptureModalProps {
  visible: boolean;
  onClose: () => void;
  /** Reçoit le chemin temporaire de la photo prise (à copier ensuite dans Documents). */
  onCapture: (temporaryUri: string) => void;
}

/** Organisme : caméra VisionCamera plein écran dans une `Modal`, pour prendre une photo. */
export function CameraCaptureModal({
  visible,
  onClose,
  onCapture,
}: CameraCaptureModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <CameraPermissionGate onCancel={onClose}>
        {visible ? (
          <CameraView onClose={onClose} onCapture={onCapture} />
        ) : null}
      </CameraPermissionGate>
    </Modal>
  );
}

function CameraView({
  onClose,
  onCapture,
}: Omit<CameraCaptureModalProps, 'visible'>) {
  const device = useCameraDevice('back');
  const cameraRef = useRef<Camera>(null);
  const [busy, setBusy] = useState(false);

  const takePhoto = useCallback(async () => {
    if (!cameraRef.current || busy) {
      return;
    }
    setBusy(true);
    try {
      const photo = await cameraRef.current.takePhoto({ flash: 'off' });
      onCapture(`file://${photo.path}`);
    } catch (error) {
      Alert.alert('Photo impossible', getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }, [busy, onCapture]);

  if (!device) {
    return (
      <View style={styles.center}>
        <AppText tone="inverse">
          Aucune caméra disponible sur cet appareil.
        </AppText>
        <IconButton icon="✕" accessibilityLabel="Fermer" onPress={onClose} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive
        photo
      />
      <SafeAreaView style={styles.overlay} edges={['top', 'bottom']}>
        <IconButton
          icon="✕"
          accessibilityLabel="Fermer la caméra"
          onPress={onClose}
          filled
          style={styles.close}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Prendre la photo"
          disabled={busy}
          onPress={takePhoto}
          style={({ pressed }) => [
            styles.shutter,
            { opacity: busy || pressed ? 0.6 : 1 },
          ]}
        >
          <View style={styles.shutterInner} />
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  center: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: { flex: 1, justifyContent: 'space-between', alignItems: 'center' },
  close: { alignSelf: 'flex-start', margin: 12 },
  shutter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF',
  },
});
