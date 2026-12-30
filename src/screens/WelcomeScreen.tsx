import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, PiggyBankIllustration } from '../components';
import type { AuthStackParamList } from '../navigation/types';
import { borderRadius, colors, fontSizes, spacing, useResponsive } from '../utilities';

type WelcomeScreenProps = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

const badges = [
  { emoji: '💜', label: 'Save', background: colors.primaryLight },
  { emoji: '💛', label: 'Spend', background: colors.accentLight },
  { emoji: '💚', label: 'Grow', background: colors.successLight },
];

const perks = [
  { icon: 'clipboard-check-outline' as const, label: 'Do fun chores', tint: colors.successLight },
  { icon: 'piggy-bank-outline' as const, label: 'Save for goals', tint: colors.primaryLight },
  { icon: 'sprout' as const, label: 'Watch coins grow', tint: colors.accentLight },
];

export function WelcomeScreen({ navigation }: WelcomeScreenProps) {
  const { contentMaxWidth } = useResponsive();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={[styles.content, { maxWidth: contentMaxWidth }]} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={[styles.confetti, styles.confettiYellow]} />
          <View style={[styles.confetti, styles.confettiGreen]} />
          <View style={[styles.confetti, styles.confettiOrange]} />

          <View style={styles.titleBadge}>
            <MaterialCommunityIcons name="piggy-bank" size={22} color={colors.primaryDark} />
            <Text style={styles.titleBadgeText}>Kids' money adventure</Text>
          </View>
          <Text style={styles.appName}>KidFin</Text>
          <Text style={styles.tagline}>Learn to Save, Spend and Grow!</Text>

          <View style={styles.illustrationWrap}>
            <PiggyBankIllustration />
          </View>

          <View style={styles.badgeRow}>
            {badges.map((badge) => (
              <View key={badge.label} style={[styles.badge, { backgroundColor: badge.background }]}>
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

          <View style={styles.perkRow}>
            {perks.map((perk) => (
              <View key={perk.label} style={[styles.perkCard, { backgroundColor: perk.tint }]}>
                <MaterialCommunityIcons name={perk.icon} size={20} color={colors.primaryDark} />
                <Text style={styles.perkText}>{perk.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <ActionButton
              label="Log In"
              icon="login"
              variant="primary"
              onPress={() => navigation.navigate('Login')}
            />
            <ActionButton
              label="Register"
              icon="account-plus-outline"
              variant="secondary"
              onPress={() => navigation.navigate('Register')}
            />
          </View>

          <Text style={styles.footnote}>🔒 Your account stays safely on this device.</Text>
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
    alignSelf: 'center',
    width: '100%',
  },
  hero: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    overflow: 'hidden',
  },
  titleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.whiteOverlay,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  titleBadgeText: {
    color: colors.white,
    fontSize: fontSizes.sm,
    fontWeight: '700',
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
    flexWrap: 'wrap',
    justifyContent: 'center',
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
  perkRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  perkCard: {
    flex: 1,
    minWidth: 95,
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  perkText: {
    color: colors.text,
    fontSize: fontSizes.xs,
    fontWeight: '800',
    textAlign: 'center',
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
