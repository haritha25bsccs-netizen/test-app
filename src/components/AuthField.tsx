import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type ReturnKeyTypeOptions,
  type TextContentType,
} from 'react-native';

import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type AuthFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  secureTextEntry?: boolean;
  showPasswordToggle?: boolean;
  error?: string;
  icon?: IconName;
  keyboardType?: KeyboardTypeOptions;
  returnKeyType?: ReturnKeyTypeOptions;
  textContentType?: TextContentType;
  autoCapitalize?: 'none' | 'words' | 'sentences' | 'characters';
  onSubmitEditing?: () => void;
};

export function AuthField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  showPasswordToggle = false,
  error,
  icon,
  keyboardType = 'default',
  returnKeyType,
  textContentType,
  autoCapitalize,
  onSubmitEditing,
}: AuthFieldProps) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isSecure = secureTextEntry && !passwordVisible;
  const resolvedAutoCapitalize =
    autoCapitalize ?? (keyboardType === 'email-address' ? 'none' : 'words');

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, error && styles.inputRowError]}>
        {icon ? (
          <MaterialCommunityIcons
            name={icon}
            size={20}
            color={error ? colors.negative : colors.primary}
            style={styles.leadingIcon}
          />
        ) : null}
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          secureTextEntry={isSecure}
          keyboardType={keyboardType}
          returnKeyType={returnKeyType}
          textContentType={textContentType}
          autoCorrect={keyboardType !== 'email-address'}
          spellCheck={keyboardType === 'default'}
          autoCapitalize={resolvedAutoCapitalize}
          accessibilityLabel={label}
          onSubmitEditing={onSubmitEditing}
        />
        {secureTextEntry && showPasswordToggle ? (
          <Pressable
            onPress={() => setPasswordVisible((visible) => !visible)}
            hitSlop={spacing.sm}
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
            style={styles.toggle}
          >
            <MaterialCommunityIcons
              name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={colors.primary}
            />
          </Pressable>
        ) : null}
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
    minHeight: 50,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
  },
  inputRowError: {
    borderColor: colors.negative,
    backgroundColor: colors.negativeLight,
  },
  leadingIcon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 48,
    color: colors.text,
    fontSize: fontSizes.md,
  },
  toggle: {
    paddingLeft: spacing.sm,
  },
  error: {
    color: colors.negative,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
});
