import React, { forwardRef } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';
import { AppText, Input, type InputProps } from '@/components/atoms';

export interface FormFieldProps extends InputProps {
  label: string;
  error?: string;
  hint?: string;
}

/** Molécule : libellé + champ + message d'erreur (validation champ par champ). */
export const FormField = forwardRef<TextInput, FormFieldProps>(
  function FormField({ label, error, hint, ...inputProps }, ref) {
    return (
      <View style={styles.field}>
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
        <Input
          ref={ref}
          hasError={Boolean(error)}
          accessibilityLabel={label}
          {...inputProps}
        />
        {error ? (
          <AppText
            variant="caption"
            tone="danger"
            style={styles.message}
            accessibilityLiveRegion="polite"
          >
            {error}
          </AppText>
        ) : hint ? (
          <AppText variant="caption" tone="muted" style={styles.message}>
            {hint}
          </AppText>
        ) : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  field: { marginBottom: 14 },
  label: { marginBottom: 6 },
  message: { marginTop: 4 },
});
