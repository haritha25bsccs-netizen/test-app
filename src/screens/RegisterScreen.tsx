import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  AuthField,
  FeedbackBanner,
  ScreenContainer,
  ScreenHeader,
} from '../components';
import { useAuth } from '../context';
import type { AuthStackParamList } from '../navigation/types';
import {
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
    try {
      const result = await register({ childName, parentName, email, password });
      if (!result.ok) {
        setErrors({ email: result.error });
        setFormError(result.error);
        return;
      }

      setErrors({});
      setFormError(null);
      setRegisteredEmail(normalizeEmail(email));
      setSuccessName(childName.trim());
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer hasInputs contentStyle={styles.content}>
      <View style={styles.mascot}>
        <Text style={styles.mascotText}>🌟</Text>
      </View>
      <ScreenHeader
        title="Join KidFin!"
        subtitle="Start your saving adventure today."
        icon="account-plus-outline"
        tint={colors.successLight}
        iconColor={colors.successDark}
      />

      {successName ? (
        <View style={styles.successCard}>
          <Text style={styles.successEmoji}>🎉</Text>
          <Text style={styles.successTitle}>Welcome to KidFin, {successName}!</Text>
          <Text style={styles.successBody}>
            Your account is saved on this device. Log in to start exploring chores, goals and
            rewards.
          </Text>
          <ActionButton
            label="Go to Log In"
            icon="login"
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
              icon="account-child-outline"
              returnKeyType="next"
              textContentType="givenName"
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
              icon="account-supervisor-outline"
              returnKeyType="next"
              textContentType="name"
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
              icon="email-outline"
              keyboardType="email-address"
              returnKeyType="next"
              textContentType="emailAddress"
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
              icon="lock-outline"
              secureTextEntry
              showPasswordToggle
              returnKeyType="next"
              textContentType="newPassword"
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
              icon="lock-check-outline"
              secureTextEntry
              showPasswordToggle
              returnKeyType="go"
              textContentType="newPassword"
              autoCapitalize="none"
              error={errors.confirmPassword}
              onSubmitEditing={handleRegister}
            />

            {formError ? <FeedbackBanner message={formError} tone="error" /> : null}

            <ActionButton
              label={submitting ? 'Creating account...' : 'Create Account'}
              icon="account-plus"
              variant="success"
              loading={submitting}
              onPress={handleRegister}
            />
          </View>

          <Pressable
            onPress={() => navigation.navigate('Login')}
            style={styles.link}
            accessibilityRole="button"
          >
            <Text style={styles.linkText}>Already have an account? Log In</Text>
          </Pressable>
        </>
      )}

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
    backgroundColor: colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.success,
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
  successCard: {
    backgroundColor: colors.successLight,
    borderRadius: 24,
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
