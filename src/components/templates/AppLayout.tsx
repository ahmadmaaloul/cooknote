import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { Header, type HeaderProps } from '@/components/organisms';
import { useTheme } from '@/theme';

export interface AppLayoutProps {
  children: React.ReactNode;
  /** En-tête optionnel (les écrans dans un Stack utilisent l'en-tête natif). */
  header?: HeaderProps;
  /** Contenu défilant (formulaires) ou non (listes virtualisées). */
  scroll?: boolean;
  /** Bords protégés par la zone sûre (par défaut : aucun en haut quand un en-tête natif existe). */
  edges?: readonly Edge[];
  padded?: boolean;
  footer?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Template de mise en page commun à tous les écrans :
 * zone sûre, barre d'état selon le thème, en-tête, gestion du clavier et défilement.
 */
export function AppLayout({
  children,
  header,
  scroll = false,
  edges = ['left', 'right'],
  padded = true,
  footer,
  contentStyle,
}: AppLayoutProps) {
  const { theme, isDark } = useTheme();
  const padding = padded ? theme.spacing.lg : 0;

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />
      {header ? <Header {...header} /> : null}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[
              { padding, paddingBottom: padding + theme.spacing.xl },
              contentStyle,
            ]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flex, { padding }, contentStyle]}>
            {children}
          </View>
        )}
        {footer ? (
          <View
            style={[
              styles.footer,
              {
                padding: theme.spacing.lg,
                borderTopColor: theme.colors.border,
                backgroundColor: theme.colors.background,
              },
            ]}
          >
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  footer: { borderTopWidth: StyleSheet.hairlineWidth },
});
