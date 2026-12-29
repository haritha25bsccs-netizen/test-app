import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, AuthField, ScreenHeader } from '../components';
import type { RootStackParamList } from '../navigation/types';
import {
  borderRadius,
  colors,
  fontSizes,
  spacing,
  validateEmail,
  validatePassword,
} from '../utilities';

type RegisterScreenProps = NativeStackScreenProps<RootStackParamList, 'Register'>;

type RegisterErrors = {
  name?: string;
  email?: string;
  password?: string;
};

export function RegisterScreen({ navigation }: RegisterScreenProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<RegisterErrors>({});

  const handleRegister = () => {
    const nextErrors: RegisterErrors = {
      name: name.trim() ? undefined : 'Please enter your name.',
      email: validateEmail(email),
      password: validatePassword(password),
    };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.email || nextErrors.password) return;

    navigation.navigate('Main');
  };

  const hasErrors = Boolean(errors.name || errors.email || errors.password);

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

        <View style={styles.form}>
          <AuthField
            label="Your name"
            value={name}
            onChangeText={(value) => {
              setName(value);
              if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
            }}
            placeholder="Alex"
            error={errors.name}
          />
          <AuthField
            label="Email"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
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
            }}
            placeholder="Choose a password"
            secureTextEntry
            showPasswordToggle
            autoCapitalize="none"
            error={errors.password}
          />

          {hasErrors ? (
            <Text style={styles.summaryError} accessibilityRole="alert">
              Please fix the highlighted fields to create your account.
            </Text>
          ) : null}

          <ActionButton label="Create Account" variant="success" onPress={handleRegister} />
        </View>

        <Pressable onPress={() => navigation.navigate('Login')} style={styles.link}>
          <Text style={styles.linkText}>Already have an account? Log In</Text>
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
