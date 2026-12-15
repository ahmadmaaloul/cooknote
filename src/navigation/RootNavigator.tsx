import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WelcomeScreen } from '@/screens/home/WelcomeScreen';
import { selectIsAuthenticated, useAuthStore } from '@/store/useAuthStore';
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
        <Stack.Screen name="Main" component={WelcomeScreen} />
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} options={{ animationTypeForReplace: 'pop' }} />
      )}
    </Stack.Navigator>
  );
}
