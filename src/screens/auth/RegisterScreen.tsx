import React, { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, type TextInput } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppText, Button } from '@/components/atoms';
import { FormField, PasswordField } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme';
import type { RegisterInput } from '@/types';
import { validateRegister } from '@/utils/validators';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;
type Field = keyof RegisterInput;

const EMPTY_FORM: RegisterInput = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export function RegisterScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { status, storeErrors, register, resetStatus } = useAuthStore(
    useShallow(state => ({
      status: state.status,
      storeErrors: state.fieldErrors,
      register: state.register,
      resetStatus: state.resetStatus,
    })),
  );
  const [form, setForm] = useState<RegisterInput>(EMPTY_FORM);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  // Validation champ par champ, recalculée à chaque saisie.
  const localErrors = useMemo(() => validateRegister(form), [form]);

  const errorFor = (field: Field): string | undefined =>
    (touched[field] ? localErrors[field] : undefined) ?? storeErrors[field];

  const update = useCallback(
    (field: Field) => (value: string) => {
      setForm(current => ({ ...current, [field]: value }));
    },
    [],
  );

  const markTouched = (field: Field) => () =>
    setTouched(current => ({ ...current, [field]: true }));

  const handleSubmit = useCallback(() => {
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    register(form);
  }, [form, register]);

  const goBack = useCallback(() => {
    resetStatus();
    navigation.goBack();
  }, [navigation, resetStatus]);

  return (
    <AppLayout
      scroll
      edges={['top', 'left', 'right', 'bottom']}
      header={{ title: 'Inscription', onBack: goBack }}
    >
      <AppText tone="muted" style={{ marginBottom: theme.spacing.lg }}>
        Votre compte reste sur ce téléphone : aucune donnée n'est envoyée sur
        Internet.
      </AppText>
      <FormField
        label="Nom"
        value={form.name}
        onChangeText={update('name')}
        onBlur={markTouched('name')}
        error={errorFor('name')}
        autoComplete="name"
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <FormField
        ref={emailRef}
        label="Email"
        value={form.email}
        onChangeText={update('email')}
        onBlur={markTouched('email')}
        error={errorFor('email')}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <PasswordField
        ref={passwordRef}
        label="Mot de passe (8 caractères minimum)"
        value={form.password}
        onChangeText={update('password')}
        onBlur={markTouched('password')}
        error={errorFor('password')}
        returnKeyType="next"
        onSubmitEditing={() => confirmRef.current?.focus()}
      />
      <PasswordField
        ref={confirmRef}
        label="Confirmation du mot de passe"
        value={form.confirmPassword}
        onChangeText={update('confirmPassword')}
        onBlur={markTouched('confirmPassword')}
        error={errorFor('confirmPassword')}
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />
      <Button
        title="Créer mon compte"
        onPress={handleSubmit}
        loading={status === 'loading'}
        style={styles.submit}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  submit: { marginTop: 8 },
});
