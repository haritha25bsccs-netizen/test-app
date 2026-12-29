import { Pressable, StyleSheet, Text } from 'react-native';

import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type ActionButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'success' | 'warning';
};

const variantStyles = {
  primary: { background: colors.primary, text: colors.onPrimary },
  secondary: { background: colors.accent, text: colors.text },
  success: { background: colors.successDark, text: colors.onPrimary },
  warning: { background: colors.warning, text: colors.text },
} as const;

export function ActionButton({
  label,
  onPress,
  disabled = false,
  variant = 'primary',
}: ActionButtonProps) {
  const paletteForVariant = variantStyles[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: paletteForVariant.background },
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={[styles.label, { color: paletteForVariant.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.82,
  },
  label: {
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
});
