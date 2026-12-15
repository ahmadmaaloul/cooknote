import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from '@/components/atoms';

/** Bouton du header qui ouvre le Profil (présent sur les écrans racines des onglets). */
export function HeaderProfileButton() {
  const navigation = useNavigation();
  return (
    <IconButton
      icon="👤"
      size={20}
      accessibilityLabel="Ouvrir le profil"
      onPress={() => navigation.navigate('Profile')}
    />
  );
}
