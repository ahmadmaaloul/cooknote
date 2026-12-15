import React, { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, View, type TextInput } from 'react-native';
import { AppText, Input, type InputProps } from '@/components/atoms';

export interface PasswordFieldProps
  extends Omit<InputProps, 'secureTextEntry'> {
  label: string;
  error?: string;
}

/** Molécule champ mot de passe avec bouton « Afficher / Masquer ». */
export const PasswordField = forwardRef<TextInput, PasswordFieldProps>(
  function PasswordField({ label, error, ...inputProps }, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <View style={styles.field}>
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
        <View>
          <Input
            ref={ref}
            secureTextEntry={!visible}
            autoCapitalize="none"
            autoCorrect={false}
            hasError={Boolean(error)}
            accessibilityLabel={label}
            style={styles.input}
            {...inputProps}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
            }
            onPress={() => setVisible(current => !current)}
            style={styles.toggle}
            hitSlop={8}
          >
            <AppText variant="label" tone="primary">
              {visible ? 'Masquer' : 'Afficher'}
            </AppText>
          </Pressable>
        </View>
        {error ? (
          <AppText variant="caption" tone="danger" style={styles.message}>
            {error}
          </AppText>
        ) : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  field: { marginBottom: 14 },
  label: { marginBottom: 6 },
  input: { paddingRight: 86 },
  toggle: {
    position: 'absolute',
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  message: { marginTop: 4 },
});
