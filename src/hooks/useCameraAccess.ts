import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';
import {
  Camera,
  type CameraPermissionStatus,
} from 'react-native-vision-camera';

/**
 * État de la permission caméra + actions. Si l'utilisateur refuse, on affiche un message
 * et un lien vers les réglages ; l'état est relu au retour au premier plan.
 */
export function useCameraAccess() {
  const [status, setStatus] = useState<CameraPermissionStatus>(() =>
    Camera.getCameraPermissionStatus(),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        setStatus(Camera.getCameraPermissionStatus());
      }
    });
    return () => subscription.remove();
  }, []);

  const request = useCallback(async (): Promise<boolean> => {
    const result = await Camera.requestCameraPermission();
    setStatus(result);
    return result === 'granted';
  }, []);

  const openSettings = useCallback(() => {
    Linking.openSettings();
  }, []);

  return {
    status,
    isGranted: status === 'granted',
    isDenied: status === 'denied' || status === 'restricted',
    request,
    openSettings,
  };
}
