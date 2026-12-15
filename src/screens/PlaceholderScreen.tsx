import React from 'react';
import { StateView } from '@/components/molecules';
import { AppLayout } from '@/components/templates';

/** Écran temporaire affiché tant que la fonctionnalité n'est pas fusionnée. */
export function PlaceholderScreen() {
  return (
    <AppLayout>
      <StateView type="empty" icon="🚧" title="Bientôt disponible" message="Cette section arrive dans une prochaine version." />
    </AppLayout>
  );
}
