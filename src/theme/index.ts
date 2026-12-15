import { darkColors, lightColors, type ColorPalette } from './colors';
import { radius, spacing, typography } from './tokens';

export type ThemeMode = 'light' | 'dark';

export interface Theme {
  mode: ThemeMode;
  colors: ColorPalette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
}

export const themes: Record<ThemeMode, Theme> = {
  light: { mode: 'light', colors: lightColors, spacing, radius, typography },
  dark: { mode: 'dark', colors: darkColors, spacing, radius, typography },
};

export { spacing, radius, typography } from './tokens';
export type { TypographyVariant } from './tokens';
export type { ColorPalette } from './colors';
export { CATEGORY_META, DIFFICULTY_LABELS } from './labels';
export type { CategoryMeta } from './labels';
export { ThemeProvider, useTheme } from './ThemeContext';
