import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, PiggyBankIllustration } from '../components';
import type { AuthStackParamList } from '../navigation/types';
import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type WelcomeScreenProps = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

const badges = [
  { emoji: '💜', label: 'Save', background: colors.primaryLight },
  { emoji: '💛', label: 'Spend', background: colors.accentLight },
  { emoji: '💚', label: 'Grow', background: colors.successLight },
];

export function WelcomeScreen({ navigation }: WelcomeScreenProps) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={[styles.confetti, styles.confettiYellow]} />
          <View style={[styles.confetti, styles.confettiGreen]} />
          <View style={[styles.confetti, styles.confettiOrange]} />

          <Text style={styles.appName}>KidFin</Text>
          <Text style={styles.tagline}>Learn to Save, Spend and Grow!</Text>

          <View style={styles.illustrationWrap}>
            <PiggyBankIllustration />
          </View>

          <View style={styles.badgeRow}>
            {badges.map((badge) => (
              <View
                key={badge.label}
                style={[styles.badge, { backgroundColor: badge.background }]}
              >
                <Text style={styles.badgeText}>
                  {badge.emoji} {badge.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Ready to grow your money?</Text>
          <Text style={styles.panelSubtitle}>
            Complete chores, earn rewards and save for the things you love.
          </Text>

          <View style={styles.actions}>
            <ActionButton
              label="Log In"
              variant="primary"
              onPress={() => navigation.navigate('Login')}
            />
            <ActionButton
              label="Register"
              variant="secondary"
              onPress={() => navigation.navigate('Register')}
            />
          </View>

          <Text style={styles.footnote}>You can also explore the demo without an account.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  content: {
    flexGrow: 1,
  },
  hero: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    overflow: 'hidden',
  },
  confetti: {
    position: 'absolute',
    borderRadius: borderRadius.pill,
  },
  confettiYellow: {
    top: spacing.xl,
    left: 24,
    width: 14,
    height: 14,
    backgroundColor: colors.accent,
  },
  confettiGreen: {
    top: spacing.xxl + 8,
    right: 28,
    width: 12,
    height: 12,
    backgroundColor: colors.success,
  },
  confettiOrange: {
    top: spacing.xxxl + 40,
    right: 18,
    width: 10,
    height: 10,
    backgroundColor: colors.warning,
  },
  appName: {
    color: colors.white,
    fontSize: fontSizes.hero,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  tagline: {
    color: colors.accent,
    fontSize: fontSizes.xl,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  illustrationWrap: {
    marginVertical: spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  badge: {
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  badgeText: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  panel: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xxl,
    borderTopRightRadius: borderRadius.xxl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  panelTitle: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '800',
  },
  panelSubtitle: {
    color: colors.muted,
    fontSize: fontSizes.md,
    lineHeight: 21,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  footnote: {
    color: colors.muted,
    fontSize: fontSizes.sm,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
