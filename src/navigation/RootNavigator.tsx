import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfileScreen } from '@/screens/profile';
import { ScanQrScreen } from '@/screens/scan';
import { ShareRecipeScreen } from '@/screens/share';
import { selectIsAuthenticated, useAuthStore } from '@/store/useAuthStore';
import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Flux public / privé selon la session persistée :
 * si une session existe, l'utilisateur arrive directement dans la partie privée.
 */
export function RootNavigator() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Group>
          <Stack.Screen name="Main" component={AppTabs} />
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ headerShown: true, title: 'Profil' }}
          />
          <Stack.Group
            screenOptions={{ presentation: 'modal', headerShown: true }}
          >
            <Stack.Screen
              name="ScanQr"
              component={ScanQrScreen}
              options={{ title: 'Scanner un QR code' }}
            />
            <Stack.Screen
              name="ShareRecipe"
              component={ShareRecipeScreen}
              options={{ title: 'Partager la recette' }}
            />
          </Stack.Group>
        </Stack.Group>
      ) : (
        <Stack.Screen
          name="Auth"
          component={AuthStack}
          options={{ animationTypeForReplace: 'pop' }}
        />
      )}
    </Stack.Navigator>
  );
}
