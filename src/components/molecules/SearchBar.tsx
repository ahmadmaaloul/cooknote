import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, IconButton, Input } from '@/components/atoms';
import { useTheme } from '@/theme';

export interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

/** Molécule barre de recherche (champ + loupe + bouton effacer). */
export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Rechercher une recette, un ingrédient…',
}: SearchBarProps) {
  const { theme } = useTheme();
  return (
    <View style={styles.row}>
      <AppText style={[styles.icon, { left: theme.spacing.md }]}>🔍</AppText>
      <Input
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel="Rechercher"
        style={styles.input}
      />
      {value.length > 0 ? (
        <IconButton
          icon="✕"
          size={16}
          accessibilityLabel="Effacer la recherche"
          onPress={() => onChangeText('')}
          style={styles.clear}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { justifyContent: 'center' },
  icon: { position: 'absolute', zIndex: 1, fontSize: 16 },
  input: { paddingLeft: 40, paddingRight: 44 },
  clear: { position: 'absolute', right: 0 },
});
