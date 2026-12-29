import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, AuthField, ScreenHeader } from '../components';
import { useAuth } from '../context';
import type { AuthStackParamList } from '../navigation/types';
import {
  borderRadius,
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
    const result = await login(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    // Auth state switches navigation to the main app automatically.
  };

  const hasFieldErrors = Boolean(errors.email || errors.password);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mascot}>
          <Text style={styles.mascotText}>🐷</Text>
        </View>
        <ScreenHeader title="Welcome back!" subtitle="Log in to keep growing your money." />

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
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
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
            secureTextEntry
            showPasswordToggle
            autoCapitalize="none"
            error={errors.password}
          />

          {formError ? (
            <Text style={styles.summaryError} accessibilityRole="alert">
              {formError}
            </Text>
          ) : hasFieldErrors ? (
            <Text style={styles.summaryError} accessibilityRole="alert">
              Please fix the highlighted fields to log in.
            </Text>
          ) : (
            <Text style={styles.hint}>Use the email and password you registered with.</Text>
          )}

          <ActionButton
            label={submitting ? 'Logging in...' : 'Log In'}
            onPress={handleLogin}
            disabled={submitting}
          />
        </View>

        <Pressable onPress={() => navigation.navigate('Register')} style={styles.link}>
          <Text style={styles.linkText}>New to KidFin? Create an account</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('Welcome')} style={styles.link}>
          <Text style={styles.backLink}>← Back to Welcome</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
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
  },
  mascotText: {
    fontSize: fontSizes.title,
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryError: {
    color: colors.negative,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  hint: {
    color: colors.muted,
    fontSize: fontSizes.sm,
  },
  link: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  linkText: {
    color: colors.primary,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  backLink: {
    color: colors.muted,
    fontSize: fontSizes.md,
    fontWeight: '600',
  },
});
