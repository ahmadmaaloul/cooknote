import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps
  extends Omit<PressableProps, 'style' | 'children'> {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
  icon?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Atome bouton avec variantes, état de chargement et icône (emoji) optionnelle. */
export function Button({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  icon,
  compact,
  style,
  ...rest
}: ButtonProps) {
  const { theme } = useTheme();
  const { colors } = theme;
  const palette: Record<
    ButtonVariant,
    { bg: string; fg: string; border: string }
  > = {
    primary: {
      bg: colors.primary,
      fg: colors.onPrimary,
      border: colors.primary,
    },
    secondary: {
      bg: colors.primaryMuted,
      fg: colors.primary,
      border: colors.primaryMuted,
    },
    ghost: { bg: 'transparent', fg: colors.primary, border: colors.border },
    danger: { bg: colors.danger, fg: '#FFFFFF', border: colors.danger },
  };
  const current = palette[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: current.bg,
          borderColor: current.border,
          borderRadius: theme.radius.md,
          paddingVertical: compact ? theme.spacing.sm : theme.spacing.md,
          paddingHorizontal: compact ? theme.spacing.md : theme.spacing.lg,
          opacity: isDisabled ? 0.55 : pressed ? 0.8 : 1,
        },
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={current.fg} />
      ) : (
        <View style={styles.content}>
          {icon ? (
            <AppText style={[styles.icon, { color: current.fg }]}>
              {icon}
            </AppText>
          ) : null}
          <AppText variant="subheading" style={{ color: current.fg }}>
            {title}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  content: { flexDirection: 'row', alignItems: 'center' },
  icon: { marginRight: 6, fontSize: 16 },
});
