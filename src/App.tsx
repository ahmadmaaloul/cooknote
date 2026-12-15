import React from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

/**
 * Point d'entrée de l'application CookNote.
 * Version minimale stable : la navigation et les stores sont branchés
 * dans les branches de fonctionnalités suivantes.
 */
function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        <Text style={styles.title}>CookNote</Text>
        <Text style={styles.subtitle}>Recettes · Courses · Carnet</Text>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF8F1',
  },
  title: { fontSize: 32, fontWeight: '800', color: '#E2572B' },
  subtitle: { marginTop: 8, fontSize: 16, color: '#5B4B42' },
});

export default App;
