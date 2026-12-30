import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionButton, AuthField, FeedbackBanner, ScreenContainer, ScreenHeader } from '../components';
import { useAuth } from '../context';
import type { AuthStackParamList } from '../navigation/types';
import {
  colors,
  fontSizes,
  spacing,
  validateLoginDetails,
  type LoginErrors,
} from '../utilities';

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: LoginScreenProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    const nextErrors = validateLoginDetails(email, password);
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setSubmitting(true);
    try {
      const result = await login(email, password);
      if (!result.ok) {
        setFormError(result.error);
      }
      // Auth state switches navigation to the main app automatically.
    } finally {
      setSubmitting(false);
    }
  };

  const hasFieldErrors = Boolean(errors.email || errors.password);

  return (
    <ScreenContainer hasInputs contentStyle={styles.content}>
      <View style={styles.mascot}>
        <Text style={styles.mascotText}>🐷</Text>
      </View>
      <ScreenHeader
        title="Welcome back!"
        subtitle="Log in to keep growing your money."
        icon="login-variant"
        tint={colors.primaryLight}
      />

      <View style={styles.form}>
        <AuthField
          label="Email"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
            setFormError(null);
          }}
          placeholder="alex@kidfin.app"
          icon="email-outline"
          keyboardType="email-address"
          returnKeyType="next"
          textContentType="emailAddress"
          autoCapitalize="none"
          error={errors.email}
          onSubmitEditing={handleLogin}
        />
        <AuthField
          label="Password"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
            setFormError(null);
          }}
          placeholder="Enter your password"
          icon="lock-outline"
          secureTextEntry
          showPasswordToggle
          returnKeyType="go"
          textContentType="password"
          autoCapitalize="none"
          error={errors.password}
          onSubmitEditing={handleLogin}
        />

        {formError ? (
          <FeedbackBanner message={formError} tone="error" />
        ) : hasFieldErrors ? (
          <FeedbackBanner message="Please fix the highlighted fields to log in." tone="error" />
        ) : (
          <View style={styles.hintRow}>
            <Text style={styles.hint}>💡 Use the email and password you registered with.</Text>
          </View>
        )}

        <ActionButton
          label={submitting ? 'Logging in...' : 'Log In'}
          icon="login"
          loading={submitting}
          onPress={handleLogin}
        />
      </View>

      <Pressable
        onPress={() => navigation.navigate('Register')}
        style={styles.link}
        accessibilityRole="button"
      >
        <Text style={styles.linkText}>New to KidFin? Create an account →</Text>
      </Pressable>
      <Pressable
        onPress={() => navigation.navigate('Welcome')}
        style={styles.link}
        accessibilityRole="button"
      >
        <Text style={styles.backLink}>← Back to Welcome</Text>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  mascot: {
    alignSelf: 'flex-start',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.accent,
  },
  mascotText: {
    fontSize: fontSizes.title,
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: spacing.lg,
    gap: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hintRow: {
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    padding: spacing.md,
  },
  hint: {
    color: colors.primaryDark,
    fontSize: fontSizes.sm,
    fontWeight: '600',
  },
  link: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    minHeight: 44,
    justifyContent: 'center',
  },
  linkText: {
    color: colors.primary,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  backLink: {
    color: colors.muted,
    fontSize: fontSizes.md,
    fontWeight: '600',
  },
});
