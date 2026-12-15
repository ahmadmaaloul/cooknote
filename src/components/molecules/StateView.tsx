import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppText, Button } from '@/components/atoms';
import { useTheme } from '@/theme';

export type StateViewProps =
  | { type: 'loading'; message?: string }
  | {
      type: 'empty';
      title: string;
      message?: string;
      icon?: string;
      actionLabel?: string;
      onAction?: () => void;
    }
  | { type: 'error'; message: string; onRetry: () => void };

/** Molécule des états obligatoires : chargement, liste vide, erreur + Réessayer. */
export function StateView(props: StateViewProps) {
  const { theme } = useTheme();
  switch (props.type) {
    case 'loading':
      return (
        <View style={styles.container} accessibilityRole="progressbar">
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <AppText tone="muted" style={styles.message}>
            {props.message ?? 'Chargement…'}
          </AppText>
        </View>
      );
    case 'empty':
      return (
        <View style={styles.container}>
          <AppText style={styles.icon}>{props.icon ?? '🍽️'}</AppText>
          <AppText variant="subheading" center>
            {props.title}
          </AppText>
          {props.message ? (
            <AppText tone="muted" center style={styles.message}>
              {props.message}
            </AppText>
          ) : null}
          {props.actionLabel && props.onAction ? (
            <Button
              title={props.actionLabel}
              variant="secondary"
              compact
              onPress={props.onAction}
              style={styles.action}
            />
          ) : null}
        </View>
      );
    case 'error':
      return (
        <View style={styles.container} accessibilityLiveRegion="assertive">
          <AppText style={styles.icon}>⚠️</AppText>
          <AppText variant="subheading" center>
            Oups, le chargement a échoué
          </AppText>
          <AppText tone="muted" center style={styles.message}>
            {props.message}
          </AppText>
          <Button
            title="Réessayer"
            icon="🔄"
            onPress={props.onRetry}
            style={styles.action}
          />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  icon: { fontSize: 40, lineHeight: 50, marginBottom: 8 },
  message: { marginTop: 6 },
  action: { marginTop: 16, alignSelf: 'center' },
});
