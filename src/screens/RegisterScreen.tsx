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
  normalizeEmail,
  spacing,
  validateRegistrationDetails,
  type RegistrationErrors,
} from '../utilities';

type RegisterScreenProps = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: RegisterScreenProps) {
  const { register } = useAuth();
  const [childName, setChildName] = useState('');
  const [parentName, setParentName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successName, setSuccessName] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const clearError = (field: keyof RegistrationErrors) => {
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  };

  const handleRegister = async () => {
    const nextErrors = validateRegistrationDetails({
      childName,
      parentName,
      email,
      password,
      confirmPassword,
    });

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      setFormError('Please fix the highlighted fields to create your account.');
      return;
    }

    setSubmitting(true);
    const result = await register({ childName, parentName, email, password });
    setSubmitting(false);

    if (!result.ok) {
      setErrors({ email: result.error });
      setFormError(result.error);
      return;
    }

    setErrors({});
    setFormError(null);
    setRegisteredEmail(normalizeEmail(email));
    setSuccessName(childName.trim());
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mascot}>
          <Text style={styles.mascotText}>🌟</Text>
        </View>
        <ScreenHeader title="Join KidFin!" subtitle="Start your saving adventure today." />

        {successName ? (
          <View style={styles.successCard}>
            <Text style={styles.successEmoji}>🎉</Text>
            <Text style={styles.successTitle}>Welcome to KidFin, {successName}!</Text>
            <Text style={styles.successBody}>
              Your account is saved on this device. Log in to start exploring chores, goals
              and rewards.
            </Text>
            <ActionButton
              label="Go to Log In"
              variant="success"
              onPress={() => navigation.navigate('Login', { email: registeredEmail })}
            />
          </View>
        ) : (
          <>
            <View style={styles.form}>
              <AuthField
                label="Child's name"
                value={childName}
                onChangeText={(value) => {
                  setChildName(value);
                  if (errors.childName) clearError('childName');
                }}
                placeholder="Alex"
                error={errors.childName}
              />
              <AuthField
                label="Parent's name"
                value={parentName}
                onChangeText={(value) => {
                  setParentName(value);
                  if (errors.parentName) clearError('parentName');
                }}
                placeholder="Sam"
                error={errors.parentName}
              />
              <AuthField
                label="Email"
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  if (errors.email) clearError('email');
                }}
                placeholder="parent@kidfin.app"
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
              />
              <AuthField
                label="Password"
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  if (errors.password) clearError('password');
                }}
                placeholder="At least 6 characters"
                secureTextEntry
                showPasswordToggle
                autoCapitalize="none"
                error={errors.password}
              />
              <AuthField
                label="Confirm password"
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  if (errors.confirmPassword) clearError('confirmPassword');
                }}
                placeholder="Re-enter your password"
                secureTextEntry
                showPasswordToggle
                autoCapitalize="none"
                error={errors.confirmPassword}
              />

              {formError ? (
                <Text style={styles.summaryError} accessibilityRole="alert">
                  {formError}
                </Text>
              ) : null}

              <ActionButton
                label={submitting ? 'Creating account...' : 'Create Account'}
                variant="success"
                onPress={handleRegister}
                disabled={submitting}
              />
            </View>

            <Pressable onPress={() => navigation.navigate('Login')} style={styles.link}>
              <Text style={styles.linkText}>Already have an account? Log In</Text>
            </Pressable>
          </>
        )}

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
    backgroundColor: colors.successLight,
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
  successCard: {
    backgroundColor: colors.successLight,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.success,
  },
  successEmoji: {
    fontSize: fontSizes.hero,
    textAlign: 'center',
  },
  successTitle: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '800',
    textAlign: 'center',
  },
  successBody: {
    color: colors.text,
    fontSize: fontSizes.md,
    lineHeight: 21,
    textAlign: 'center',
  },
  summaryError: {
    color: colors.negative,
    fontSize: fontSizes.md,
    fontWeight: '800',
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
