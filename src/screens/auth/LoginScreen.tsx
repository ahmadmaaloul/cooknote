import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppText, Button } from '@/components/atoms';
import { FormField, PasswordField } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { status, error, login, resetStatus } = useAuthStore(
    useShallow(state => ({
      status: state.status,
      error: state.error,
      login: state.login,
      resetStatus: state.resetStatus,
    })),
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const passwordRef = useRef<TextInput>(null);

  const canSubmit = email.trim().length > 0 && password.length > 0;

  const handleSubmit = useCallback(() => {
    if (canSubmit) {
      login({ email, password });
    }
  }, [canSubmit, email, login, password]);

  const goToRegister = useCallback(() => {
    resetStatus();
    navigation.navigate('Register');
  }, [navigation, resetStatus]);

  return (
    <AppLayout scroll edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.hero}>
        <AppText style={styles.logo}>🍳</AppText>
        <AppText variant="title" tone="primary">
          CookNote
        </AppText>
        <AppText tone="muted" center>
          Cuisiner malin avec un petit budget.
        </AppText>
      </View>

      <AppText variant="heading" style={{ marginBottom: theme.spacing.lg }}>
        Connexion
      </AppText>
      <FormField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        placeholder="vous@exemple.fr"
      />
      <PasswordField
        ref={passwordRef}
        label="Mot de passe"
        value={password}
        onChangeText={setPassword}
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
        placeholder="••••••••"
      />
      {status === 'error' && error ? (
        <AppText
          tone="danger"
          style={styles.error}
          accessibilityLiveRegion="assertive"
        >
          {error}
        </AppText>
      ) : null}
      <Button
        title="Se connecter"
        onPress={handleSubmit}
        loading={status === 'loading'}
        disabled={!canSubmit}
      />
      <Button
        title="Créer un compte"
        variant="ghost"
        onPress={goToRegister}
        style={{ marginTop: theme.spacing.md }}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginTop: 32, marginBottom: 32 },
  logo: { fontSize: 56, lineHeight: 66 },
  error: { marginBottom: 12 },
});
