import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type ActionButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  compact?: boolean;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  accessibilityLabel?: string;
};

const variantStyles = {
  primary: { background: colors.primary, text: colors.onPrimary },
  secondary: { background: colors.accent, text: colors.text },
  success: { background: colors.successDark, text: colors.onPrimary },
  warning: { background: colors.warning, text: colors.text },
  danger: { background: colors.negative, text: colors.white },
} as const;

export function ActionButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  compact = false,
  icon,
  variant = 'primary',
  accessibilityLabel,
}: ActionButtonProps) {
  const paletteForVariant = variantStyles[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      hitSlop={2}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      android_ripple={{ color: 'rgba(255,255,255,0.28)', borderless: false }}
      style={({ pressed }) => [
        styles.button,
        compact && styles.compactButton,
        { backgroundColor: paletteForVariant.background },
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
      ]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="small" color={paletteForVariant.text} />
        ) : icon ? (
          <MaterialCommunityIcons name={icon} size={compact ? 18 : 20} color={paletteForVariant.text} />
        ) : null}
        <Text style={[styles.label, compact && styles.compactLabel, { color: paletteForVariant.text }]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 3,
  },
  compactButton: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  label: {
    fontSize: fontSizes.md,
    fontWeight: '800',
    textAlign: 'center',
    flexShrink: 1,
  },
  compactLabel: {
    fontSize: fontSizes.sm,
  },
});
