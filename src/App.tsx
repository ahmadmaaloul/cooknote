import React, { useMemo } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useStoresHydrated } from '@/hooks/useStoresHydrated';
import { RootNavigator } from '@/navigation/RootNavigator';
import { toNavigationTheme } from '@/navigation/navigationTheme';
import { ThemeProvider, useTheme } from '@/theme';

function AppContent() {
  const { theme } = useTheme();
  const hydrated = useStoresHydrated();
  const navigationTheme = useMemo(() => toNavigationTheme(theme), [theme]);

  // Tant que les stores ne sont pas réhydratés depuis MMKV, on n'affiche rien :
  // on ne veut pas montrer l'écran de connexion à un utilisateur déjà connecté.
  if (!hydrated) {
    return null;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <RootNavigator />
    </NavigationContainer>
  );
}

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
