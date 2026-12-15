export interface ColorPalette {
  primary: string;
  primaryMuted: string;
  onPrimary: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  danger: string;
  success: string;
  warning: string;
  star: string;
  overlay: string;
}

export const lightColors: ColorPalette = {
  primary: '#E2572B',
  primaryMuted: '#FCE3D8',
  onPrimary: '#FFFFFF',
  background: '#FFF8F1',
  surface: '#FFFFFF',
  surfaceAlt: '#F4ECE4',
  text: '#2B211C',
  textMuted: '#7A6A60',
  border: '#E8DCD2',
  danger: '#C62828',
  success: '#2E7D32',
  warning: '#B26A00',
  star: '#F5A623',
  overlay: 'rgba(0,0,0,0.55)',
};

export const darkColors: ColorPalette = {
  primary: '#FF7A4D',
  primaryMuted: '#4A2A1E',
  onPrimary: '#1B1210',
  background: '#151210',
  surface: '#221C19',
  surfaceAlt: '#2E2622',
  text: '#F5EDE7',
  textMuted: '#B3A49A',
  border: '#3D332E',
  danger: '#EF6A6A',
  success: '#6FCF73',
  warning: '#F2B04B',
  star: '#FFC24D',
  overlay: 'rgba(0,0,0,0.7)',
};
