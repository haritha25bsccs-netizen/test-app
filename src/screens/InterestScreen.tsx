import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, ScreenHeader, SectionTitle } from '../components';
import { useKidFin } from '../context';
import {
  borderRadius,
  calculateCompoundInterest,
  calculateSimpleInterest,
  colors,
  DEFAULT_INTEREST_PERIODS,
  fontSizes,
  formatCoins,
  getTotalSaved,
  SAVINGS_INTEREST_RATE,
  spacing,
} from '../utilities';

const CHART_PERIODS = [0, 1, 2, 3, 4];
const CHART_COLORS = [
  colors.primary,
  colors.warning,
  colors.success,
  colors.accent,
  colors.primaryDark,
];

function roundCoins(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function InterestScreen() {
  const { goals, totalInterest, interestClaimedOnSavings, claimInterest } = useKidFin();
  const [message, setMessage] = useState<string | null>(null);

  const totalSaved = getTotalSaved(goals);
  const initialSavings = Math.max(0, roundCoins(totalSaved - interestClaimedOnSavings));
  const virtualInterestEarned = calculateSimpleInterest(initialSavings, {
    rate: SAVINGS_INTEREST_RATE,
    periods: DEFAULT_INTEREST_PERIODS,
  });
  const finalBalance = roundCoins(initialSavings + virtualInterestEarned);
  const ratePercent = Math.round(SAVINGS_INTEREST_RATE * 100);

  // If there are no eligible savings yet, show a small example so the chart still teaches growth.
  const chartBase = initialSavings > 0 ? initialSavings : totalSaved > 0 ? totalSaved : 20;
  const usingExample = initialSavings === 0 && totalSaved === 0;

  const chartData = useMemo(
    () =>
      CHART_PERIODS.map((period, index) => {
        const interest = calculateCompoundInterest(chartBase, {
          rate: SAVINGS_INTEREST_RATE,
          periods: period,
          compoundsPerPeriod: 12,
        });
        return {
          period,
          label: period === 0 ? 'Now' : `Period ${period}`,
          value: roundCoins(chartBase + interest),
          interest: roundCoins(interest),
          color: CHART_COLORS[index % CHART_COLORS.length],
        };
      }),
    [chartBase],
  );

  const maxValue = Math.max(...chartData.map((item) => item.value), 1);

  const handleClaim = () => {
    const paid = claimInterest();
    setMessage(
      paid > 0
        ? `🎉 You earned ${formatCoins(paid)} in virtual interest! Added to your available coins.`
        : 'No new savings yet. Add coins to a goal to start earning interest.',
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Interest"
          subtitle={`See how your savings can grow with ${ratePercent}% virtual interest`}
        />

        <SectionTitle title="Your interest summary" />
        <View style={styles.summaryGrid}>
          <SummaryCard
            label="Initial savings"
            value={formatCoins(initialSavings)}
            note="New savings eligible now"
            color={colors.primaryLight}
            valueColor={colors.primaryDark}
          />
          <SummaryCard
            label="Virtual interest earned"
            value={formatCoins(virtualInterestEarned)}
            note={`${ratePercent}% for ${DEFAULT_INTEREST_PERIODS} period`}
            color={colors.successLight}
            valueColor={colors.successDark}
          />
          <SummaryCard
            label="Final balance"
            value={formatCoins(finalBalance)}
            note="Initial savings + interest"
            color={colors.accentLight}
            valueColor={colors.accentDark}
          />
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
          disabled={virtualInterestEarned <= 0}
          onPress={handleClaim}
        />

        <SectionTitle title="Savings growth over time" />
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Colourful growth chart</Text>
          <Text style={styles.chartSubtitle}>
            {usingExample
              ? `Example using ${formatCoins(chartBase)} virtual coins. Add savings to see your own chart.`
              : `Starting from ${formatCoins(chartBase)} with a ${ratePercent}% virtual rate (compounded monthly in this example).`}
          </Text>

          <View style={styles.chart}>
            {chartData.map((item) => {
              const height = Math.max(24, Math.round((item.value / maxValue) * 170));
              return (
                <View key={item.period} style={styles.barColumn}>
                  <Text style={styles.barValue}>{formatCoins(item.value)}</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { height, backgroundColor: item.color }]} />
                  </View>
                  <Text style={styles.barLabel}>{item.label}</Text>
                  <Text style={styles.barInterest}>+{formatCoins(item.interest)}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.legendRow}>
            <LegendDot color={colors.primary} label="Start" />
            <LegendDot color={colors.warning} label="Growing" />
            <LegendDot color={colors.success} label="More growth" />
            <LegendDot color={colors.primaryDark} label="Later" />
          </View>
        </View>

        <SectionTitle title="How savings grow over time" />
        <View style={styles.explainer}>
          <Text style={styles.explainerTitle}>Learning only 💡</Text>
          <Text style={styles.explainerText}>
            Your initial savings are the virtual coins you set aside. Interest is a bonus added on
            top of those savings. Over time, your balance grows because you keep your savings and
            earn extra virtual coins.
          </Text>
          <Text style={styles.explainerText}>
            Simple interest: {formatCoins(initialSavings)} x {ratePercent}% x{' '}
            {DEFAULT_INTEREST_PERIODS} period = {formatCoins(virtualInterestEarned)}. Final balance
            = {formatCoins(initialSavings)} + {formatCoins(virtualInterestEarned)} ={' '}
            {formatCoins(finalBalance)}.
          </Text>
          <Text style={styles.explainerText}>
            Compound interest can grow a bit faster because interest is added again and again. The
            chart above uses the compound interest utility to show that growth over time. This is a
            virtual learning feature — no real money is used.
          </Text>
        </View>

        <SectionTitle title="Savings details" />
        <View style={styles.card}>
          <SummaryRow label="Total savings in goals" value={formatCoins(totalSaved)} />
          <SummaryRow label="Already rewarded" value={formatCoins(interestClaimedOnSavings)} />
          <SummaryRow label="New savings eligible" value={formatCoins(initialSavings)} />
          <SummaryRow label="Virtual interest earned (all time)" value={formatCoins(totalInterest)} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryCard({
  label,
  value,
  note,
  color,
  valueColor,
}: {
  label: string;
  value: string;
  note: string;
  color: string;
  valueColor: string;
}) {
  return (
    <View style={[styles.summaryCard, { backgroundColor: color }]}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, { color: valueColor }]}>{value}</Text>
      <Text style={styles.summaryNote}>{note}</Text>
    </View>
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

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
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
  summaryGrid: {
    gap: spacing.md,
  },
  summaryCard: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryLabel: {
    color: colors.text,
    fontSize: fontSizes.sm,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  summaryValue: {
    fontSize: fontSizes.xxl,
    fontWeight: '800',
  },
  summaryNote: {
    color: colors.muted,
    fontSize: fontSizes.sm,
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
  chartCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chartTitle: {
    color: colors.text,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },
  chartSubtitle: {
    color: colors.muted,
    fontSize: fontSizes.sm,
    lineHeight: 20,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: 240,
    paddingTop: spacing.md,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  barValue: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    minHeight: 24,
  },
  barTrack: {
    width: '100%',
    minHeight: 170,
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  barFill: {
    width: '100%',
    borderRadius: borderRadius.md,
    minHeight: 24,
  },
  barLabel: {
    color: colors.text,
    fontSize: fontSizes.xs,
    fontWeight: '700',
    textAlign: 'center',
  },
  barInterest: {
    color: colors.successDark,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: borderRadius.pill,
  },
  legendLabel: {
    color: colors.muted,
    fontSize: fontSizes.xs,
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
