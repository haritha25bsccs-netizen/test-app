/** Child-friendly KidFin palette: purple, yellow, green, orange and white. */
export const palette = {
  purple: '#7C3AED',
  purpleDark: '#5B21B6',
  purpleLight: '#EDE9FE',
  yellow: '#FACC15',
  yellowLight: '#FEF9C3',
  yellowDark: '#92400E',
  green: '#22C55E',
  greenDark: '#15803D',
  greenLight: '#DCFCE7',
  orange: '#FB923C',
  orangeDark: '#C2410C',
  orangeLight: '#FFEDD5',
  white: '#FFFFFF',
  whiteOverlay: 'rgba(255, 255, 255, 0.18)',
  ink: '#2E1065',
  muted: '#6B5B8A',
  border: '#E9DFF7',
  background: '#FAF7FF',
} as const;

/** Semantic colour tokens used by components and screens. */
export const colors = {
  primary: palette.purple,
  primaryDark: palette.purpleDark,
  primaryLight: palette.purpleLight,
  accent: palette.yellow,
  accentLight: palette.yellowLight,
  accentDark: palette.yellowDark,
  success: palette.green,
  successDark: palette.greenDark,
  successLight: palette.greenLight,
  warning: palette.orange,
  warningDark: palette.orangeDark,
  warningLight: palette.orangeLight,
  background: palette.background,
  surface: palette.white,
  white: palette.white,
  whiteOverlay: palette.whiteOverlay,
  onPrimary: palette.white,
  text: palette.ink,
  muted: palette.muted,
  border: palette.border,
  positive: palette.greenDark,
  positiveLight: palette.greenLight,
  negative: palette.orangeDark,
  negativeLight: palette.orangeLight,
} as const;

export const fontSizes = {
  xs: 11,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 22,
  title: 28,
  hero: 38,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 28,
} as const;

export const borderRadius = {
  sm: 10,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 26,
  pill: 999,
} as const;

export const theme = { colors, fontSizes, spacing, borderRadius } as const;

export type Theme = typeof theme;
