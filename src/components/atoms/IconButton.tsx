import React from 'react';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

export interface IconButtonProps extends Omit<PressableProps, 'children'> {
  icon: string;
  accessibilityLabel: string;
  size?: number;
  filled?: boolean;
}

/** Atome bouton icône (emoji), avec une zone tactile d'au moins 44 pt. */
export function IconButton({
  icon,
  size = 22,
  filled = false,
  style,
  ...rest
}: IconButtonProps) {
  const { theme } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      style={state => [
        styles.button,
        {
          backgroundColor: filled ? theme.colors.surfaceAlt : 'transparent',
          borderRadius: theme.radius.pill,
          opacity: state.pressed ? 0.6 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <AppText style={{ fontSize: size, lineHeight: size + 6 }}>{icon}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
