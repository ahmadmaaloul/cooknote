import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, IconButton } from '@/components/atoms';
import { useTheme } from '@/theme';

export interface ServingsStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

/** Molécule sélecteur du nombre de personnes (1 à 8 par défaut). */
export function ServingsStepper({
  value,
  onChange,
  min = 1,
  max = 8,
}: ServingsStepperProps) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: theme.colors.surfaceAlt,
          borderRadius: theme.radius.pill,
        },
      ]}
    >
      <IconButton
        icon="➖"
        size={16}
        accessibilityLabel="Une personne de moins"
        disabled={value <= min}
        onPress={() => onChange(Math.max(min, value - 1))}
      />
      <AppText
        variant="subheading"
        accessibilityLiveRegion="polite"
        style={styles.value}
      >
        {value} pers.
      </AppText>
      <IconButton
        icon="➕"
        size={16}
        accessibilityLabel="Une personne de plus"
        disabled={value >= max}
        onPress={() => onChange(Math.min(max, value + 1))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  value: { minWidth: 64, textAlign: 'center' },
});
