import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms';
import { useTheme } from '@/theme';

export interface StatTileProps {
  icon: string;
  value: string;
  label: string;
}

/** Molécule statistique (valeur + libellé). */
export function StatTile({ icon, value, label }: StatTileProps) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.tile,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.md,
        },
      ]}
    >
      <AppText style={styles.icon}>{icon}</AppText>
      <AppText variant="heading">{value}</AppText>
      <AppText variant="caption" tone="muted" center>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderWidth: 1,
  },
  icon: { fontSize: 22, lineHeight: 28 },
});
