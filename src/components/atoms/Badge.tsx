import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

export interface BadgeProps {
  label: string;
  color?: string;
  icon?: string;
}

/** Atome étiquette (catégorie, difficulté, durée…). */
export function Badge({ label, color, icon }: BadgeProps) {
  const { theme } = useTheme();
  const tint = color ?? theme.colors.primary;
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: `${tint}22`, borderRadius: theme.radius.pill },
      ]}
    >
      <AppText variant="label" style={{ color: tint }}>
        {icon ? `${icon} ` : ''}
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
});
