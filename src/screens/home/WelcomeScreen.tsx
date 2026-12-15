import React from 'react';
import { AppText, Button } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useAuthStore } from '@/store/useAuthStore';

/** Écran privé provisoire : remplacé par les onglets dans feature/navigation. */
export function WelcomeScreen() {
  const user = useCurrentUser();
  const logout = useAuthStore(state => state.logout);
  return (
    <AppLayout edges={['top', 'left', 'right']}>
      <AppText variant="title">Bonjour {user?.name ?? ''} 👋</AppText>
      <Button title="Se déconnecter" variant="ghost" onPress={logout} style={{ marginTop: 24 }} />
    </AppLayout>
  );
}
