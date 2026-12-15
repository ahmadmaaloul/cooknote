import React, { forwardRef } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { useTheme } from '@/theme';

export interface InputProps extends TextInputProps {
  hasError?: boolean;
}

/** Atome champ de saisie contrôlé, stylé selon le thème. */
export const Input = forwardRef<TextInput, InputProps>(function Input(
  { hasError, style, multiline, ...rest },
  ref,
) {
  const { theme } = useTheme();
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={theme.colors.textMuted}
      multiline={multiline}
      style={[
        styles.input,
        theme.typography.body,
        {
          color: theme.colors.text,
          backgroundColor: theme.colors.surface,
          borderColor: hasError ? theme.colors.danger : theme.colors.border,
          borderRadius: theme.radius.md,
          paddingHorizontal: theme.spacing.md,
          minHeight: multiline ? 96 : 46,
          textAlignVertical: multiline ? 'top' : 'center',
          paddingTop: multiline ? theme.spacing.md : undefined,
        },
        style,
      ]}
      {...rest}
    />
  );
});

const styles = StyleSheet.create({
  input: { borderWidth: 1 },
});
