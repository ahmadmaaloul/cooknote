import React, { useCallback } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { AppText, Button } from '@/components/atoms';
import { SettingRow, StatTile } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useAccountActions } from '@/hooks/useAccountActions';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useProfileStats } from '@/hooks/useProfileStats';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useTheme } from '@/theme';

export function ProfileScreen() {
  const { theme, isDark, setMode } = useTheme();
  const user = useCurrentUser();
  const stats = useProfileStats();
  const simulateErrors = useSettingsStore(state => state.simulateErrors);
  const setSimulateErrors = useSettingsStore(state => state.setSimulateErrors);
  const { logout, deleteAccount } = useAccountActions();

  const confirmLogout = useCallback(() => {
    Alert.alert(
      'Se déconnecter ?',
      'Vos données restent enregistrées sur ce téléphone.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Déconnexion', style: 'destructive', onPress: logout },
      ],
    );
  }, [logout]);

  const confirmDeleteAccount = useCallback(() => {
    Alert.alert(
      'Supprimer le compte ?',
      'Le compte, les favoris, les recettes créées, la liste de courses et le carnet (photos comprises) seront définitivement supprimés.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer définitivement',
          style: 'destructive',
          onPress: () => deleteAccount(),
        },
      ],
    );
  }, [deleteAccount]);

  return (
    <AppLayout scroll>
      <View style={styles.identity}>
        <View
          style={[styles.avatar, { backgroundColor: theme.colors.primary }]}
        >
          <AppText variant="title" tone="inverse">
            {user?.name.charAt(0).toUpperCase() ?? '?'}
          </AppText>
        </View>
        <AppText variant="heading">{user?.name}</AppText>
        <AppText tone="muted">{user?.email}</AppText>
      </View>

      <AppText variant="heading" style={styles.section}>
        Statistiques
      </AppText>
      <View style={styles.grid}>
        <StatTile icon="❤️" value={String(stats.favorites)} label="Favoris" />
        <StatTile
          icon="✍️"
          value={String(stats.created)}
          label="Recettes créées"
        />
        <StatTile
          icon="🍽️"
          value={String(stats.cooked)}
          label="Plats réalisés"
        />
        <StatTile
          icon="⭐"
          value={
            stats.averageRating === null
              ? '–'
              : stats.averageRating.toLocaleString('fr-FR')
          }
          label="Note moyenne"
        />
      </View>

      <AppText variant="heading" style={styles.section}>
        Réglages
      </AppText>
      <SettingRow
        label="Thème sombre"
        description="Préférence enregistrée sur le téléphone."
        value={isDark}
        onValueChange={dark => setMode(dark ? 'dark' : 'light')}
      />
      <SettingRow
        label="Simuler des erreurs"
        description="Mode développeur : une requête sur 3 échoue pour tester les états d'erreur et le bouton Réessayer."
        value={simulateErrors}
        onValueChange={setSimulateErrors}
      />

      <Button
        title="Se déconnecter"
        icon="🚪"
        variant="ghost"
        onPress={confirmLogout}
        style={styles.logout}
      />
      <Button
        title="Supprimer mon compte"
        icon="⚠️"
        variant="danger"
        onPress={confirmDeleteAccount}
        style={styles.delete}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  identity: { alignItems: 'center', marginTop: 8, gap: 4 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  section: { marginTop: 24, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  logout: { marginTop: 28 },
  delete: { marginTop: 12 },
});
