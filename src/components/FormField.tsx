import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';

import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type FormFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  icon?: IconName;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'words' | 'sentences' | 'characters';
  accessibilityLabel?: string;
  maxLength?: number;
};

/** Reusable labelled input with a large Android/iOS touch area and inline error. */
export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  error,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  accessibilityLabel,
  maxLength,
}: FormFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, error && styles.inputRowError]}>
        {icon ? (
          <MaterialCommunityIcons
            name={icon}
            size={20}
            color={error ? colors.negative : colors.primary}
            style={styles.icon}
          />
        ) : null}
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={keyboardType !== 'email-address'}
          returnKeyType={keyboardType === 'decimal-pad' ? 'done' : 'next'}
          maxLength={maxLength}
          accessibilityLabel={accessibilityLabel ?? label}
        />
      </View>
      {error ? (
        <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
  },
  inputRowError: {
    borderColor: colors.negative,
    backgroundColor: colors.negativeLight,
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 46,
    color: colors.text,
    fontSize: fontSizes.md,
  },
  error: {
    color: colors.negative,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
});
