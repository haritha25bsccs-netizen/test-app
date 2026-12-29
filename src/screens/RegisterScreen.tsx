import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, AuthField, ScreenHeader } from '../components';
import type { RootStackParamList } from '../navigation/types';
import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type RegisterScreenProps = NativeStackScreenProps<RootStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: RegisterScreenProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleRegister = () => {
    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in your name, email and password.');
      return;
    }
    setError('');
    navigation.navigate('Main');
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

        <View style={styles.form}>
          <AuthField
            label="Your name"
            value={name}
            onChangeText={setName}
            placeholder="Alex"
          />
          <AuthField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="alex@kidfin.app"
            keyboardType="email-address"
          />
          <AuthField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Choose a password"
            secureTextEntry
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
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
  error: {
    color: colors.negative,
    fontSize: fontSizes.md,
    fontWeight: '700',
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
