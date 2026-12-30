import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, ScreenHeader, SectionTitle } from '../components';
import { useKidFin } from '../context';
import {
  borderRadius,
  calculateCompoundInterest,
  calculateSimpleInterest,
  colors,
  fontSizes,
  formatCoins,
  getTotalSaved,
  DEFAULT_INTEREST_PERIODS,
  SAVINGS_INTEREST_RATE,
  spacing,
} from '../utilities';

export function InterestScreen() {
  const { goals, totalInterest, interestClaimedOnSavings, claimInterest } = useKidFin();
  const [message, setMessage] = useState<string | null>(null);

  const totalSaved = getTotalSaved(goals);
  const eligible = Math.max(0, Math.round((totalSaved - interestClaimedOnSavings) * 100) / 100);
  const pendingInterest = calculateSimpleInterest(eligible, {
    rate: SAVINGS_INTEREST_RATE,
    periods: DEFAULT_INTEREST_PERIODS,
  });
  const compoundExample = calculateCompoundInterest(eligible, {
    rate: SAVINGS_INTEREST_RATE,
    periods: DEFAULT_INTEREST_PERIODS,
    compoundsPerPeriod: 12,
  });
  const ratePercent = Math.round(SAVINGS_INTEREST_RATE * 100);

  const handleClaim = () => {
    const paid = claimInterest();
    setMessage(
      paid > 0
        ? `?? You earned ${formatCoins(paid)} in virtual interest! Added to your available coins.`
        : 'No new savings yet. Add coins to a goal to start earning interest.',
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Interest"
          subtitle={`Earn ${ratePercent}% virtual bonus coins on new savings`}
        />

        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Ready to claim (virtual)</Text>
          <Text style={styles.heroAmount}>{formatCoins(pendingInterest)}</Text>
          <Text style={styles.heroNote}>Based on {formatCoins(eligible)} of new savings</Text>
        </View>

        {message ? (
          <View style={styles.messageCard}>
            <Text style={styles.messageText} accessibilityRole="alert">
              {message}
            </Text>
          </View>
        ) : null}

        <ActionButton
          label="Claim Interest"
          variant="success"
          disabled={pendingInterest <= 0}
          onPress={handleClaim}
        />

        <SectionTitle title="Your savings" />
        <View style={styles.card}>
          <SummaryRow label="Total savings" value={formatCoins(totalSaved)} />
          <SummaryRow label="Already rewarded" value={formatCoins(interestClaimedOnSavings)} />
          <SummaryRow label="New savings eligible" value={formatCoins(eligible)} />
          <SummaryRow label="Virtual interest earned" value={formatCoins(totalInterest)} />
        </View>

        <SectionTitle title="How it's calculated" />
        <View style={styles.card}>
          <SummaryRow label="Virtual rate" value={`${ratePercent}%`} />
          <SummaryRow label="Time period" value={`${DEFAULT_INTEREST_PERIODS} period`} />
          <SummaryRow label="Simple interest" value={formatCoins(pendingInterest)} />
          <SummaryRow label="Compound example (12x/period)" value={formatCoins(compoundExample)} />
        </View>

        <View style={styles.explainer}>
          <Text style={styles.explainerTitle}>Learning only ??</Text>
          <Text style={styles.explainerText}>
            KidFin uses virtual coins and a configurable interest rate/time period to teach how
            savings can grow. Simple interest is calculated as principal x rate x periods.
            Compound interest earns a little more because interest is added more often. No real
            money is used.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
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
    gap: spacing.xl,
  },
  hero: {
    backgroundColor: colors.successDark,
    borderRadius: borderRadius.xl,
    padding: spacing.xxl,
    gap: spacing.sm,
  },
  heroLabel: {
    color: colors.accent,
    fontSize: fontSizes.sm,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  heroAmount: {
    color: colors.white,
    fontSize: fontSizes.hero,
    fontWeight: '800',
  },
  heroNote: {
    color: colors.successLight,
    fontSize: fontSizes.md,
    fontWeight: '600',
  },
  messageCard: {
    backgroundColor: colors.successLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.success,
  },
  messageText: {
    color: colors.successDark,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowLabel: {
    color: colors.muted,
    fontSize: fontSizes.md,
  },
  rowValue: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  explainer: {
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  explainerTitle: {
    color: colors.accentDark,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },
  explainerText: {
    color: colors.text,
    fontSize: fontSizes.md,
    lineHeight: 21,
  },
});
