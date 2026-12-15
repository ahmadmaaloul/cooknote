import React from 'react';
import { Text, type TextProps } from 'react-native';
import { useTheme, type TypographyVariant } from '@/theme';

type TextTone =
  | 'default'
  | 'muted'
  | 'primary'
  | 'danger'
  | 'success'
  | 'inverse';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  tone?: TextTone;
  center?: boolean;
}

/** Atome texte : applique la typographie et la couleur du thème. */
export function AppText({
  variant = 'body',
  tone = 'default',
  center,
  style,
  ...rest
}: AppTextProps) {
  const { theme } = useTheme();
  const colorByTone: Record<TextTone, string> = {
    default: theme.colors.text,
    muted: theme.colors.textMuted,
    primary: theme.colors.primary,
    danger: theme.colors.danger,
    success: theme.colors.success,
    inverse: theme.colors.onPrimary,
  };
  return (
    <Text
      style={[
        theme.typography[variant],
        { color: colorByTone[tone] },
        center ? { textAlign: 'center' } : null,
        style,
      ]}
      {...rest}
    />
  );
}
