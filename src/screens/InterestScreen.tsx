import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  EmptyState,
  FeedbackBanner,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  SectionTitle,
  StatCard,
} from '../components';
import { useKidFin } from '../context';
import {
  calculateCompoundInterest,
  calculateSimpleInterest,
  colors,
  DEFAULT_INTEREST_PERIODS,
  fontSizes,
  formatCoins,
  getTotalSaved,
  SAVINGS_INTEREST_RATE,
  spacing,
  useResponsive,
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
  const { goals, totalInterest, interestClaimedOnSavings, claimInterest, isLoading } = useKidFin();
  const [message, setMessage] = useState<string | null>(null);
  const { chartHeight } = useResponsive();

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
          label: period === 0 ? 'Now' : `P${period}`,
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

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingView message="Loading interest details..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Interest"
        subtitle={`See how your savings can grow with ${ratePercent}% virtual interest`}
        icon="sprout"
        tint={colors.successLight}
        iconColor={colors.successDark}
      />

      <View>
        <SectionTitle title="Your interest summary" />
        <View style={styles.summaryGrid}>
          <StatCard
            label="Initial savings"
            value={formatCoins(initialSavings)}
            note="New savings eligible now"
            tint={colors.primaryLight}
            icon="wallet-outline"
            iconColor={colors.primaryDark}
            valueColor={colors.primaryDark}
          />
          <StatCard
            label="Virtual interest earned"
            value={formatCoins(virtualInterestEarned)}
            note={`${ratePercent}% for ${DEFAULT_INTEREST_PERIODS} period`}
            tint={colors.successLight}
            icon="sprout"
            iconColor={colors.successDark}
            valueColor={colors.successDark}
          />
          <StatCard
            label="Final balance"
            value={formatCoins(finalBalance)}
            note="Initial savings + interest"
            tint={colors.accentLight}
            icon="trending-up"
            iconColor={colors.accentDark}
            valueColor={colors.accentDark}
          />
        </View>
      </View>

      {message ? (
        <FeedbackBanner message={message} tone={message.includes('No new savings') ? 'info' : 'success'} />
      ) : null}

      <ActionButton
        label={virtualInterestEarned > 0 ? `Claim ${formatCoins(virtualInterestEarned)} Interest` : 'Claim Interest'}
        icon="gift-outline"
        variant="success"
        disabled={virtualInterestEarned <= 0}
        onPress={handleClaim}
      />

      {usingExample ? (
        <EmptyState
          icon="piggy-bank-outline"
          title="Save coins to earn interest"
          description={`The chart below uses an example of ${formatCoins(chartBase)} coins. Move coins into a goal to see your own growth.`}
          tint={colors.successLight}
          compact
        />
      ) : null}

      <View>
        <SectionTitle title="Savings growth over time" />
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <MaterialCommunityIcons name="chart-bar" size={22} color={colors.primaryDark} />
            <Text style={styles.chartTitle}>Colourful growth chart</Text>
          </View>
          <Text style={styles.chartSubtitle}>
            {usingExample
              ? `Example using ${formatCoins(chartBase)} virtual coins. Add savings to see your own chart.`
              : `Starting from ${formatCoins(chartBase)} with a ${ratePercent}% virtual rate (compounded monthly in this example).`}
          </Text>

          <View style={styles.chart}>
            {chartData.map((item) => {
              const height = Math.max(24, Math.round((item.value / maxValue) * chartHeight));
              return (
                <View key={item.period} style={styles.barColumn}>
                  <Text style={styles.barValue}>{formatCoins(item.value)}</Text>
                  <View style={[styles.barTrack, { minHeight: chartHeight }]}>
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
      </View>

      <View style={styles.explainer}>
        <Text style={styles.explainerTitle}>💡 Learning only</Text>
        <Text style={styles.explainerText}>
          Your initial savings are the virtual coins you set aside. Interest is a bonus added on top
          of those savings. Over time, your balance grows because you keep your savings and earn
          extra virtual coins.
        </Text>
        <Text style={styles.explainerText}>
          Simple interest: {formatCoins(initialSavings)} x {ratePercent}% x{' '}
          {DEFAULT_INTEREST_PERIODS} period = {formatCoins(virtualInterestEarned)}. Final balance ={' '}
          {formatCoins(initialSavings)} + {formatCoins(virtualInterestEarned)} ={' '}
          {formatCoins(finalBalance)}.
        </Text>
        <Text style={styles.explainerText}>
          Compound interest can grow a bit faster because interest is added again and again. The
          chart above uses the compound interest utility to show that growth over time. This is a
          virtual learning feature — no real money is used.
        </Text>
      </View>

      <View>
        <SectionTitle title="Savings details" />
        <View style={styles.card}>
          <SummaryRow label="Total savings in goals" value={formatCoins(totalSaved)} />
          <SummaryRow label="Already rewarded" value={formatCoins(interestClaimedOnSavings)} />
          <SummaryRow label="New savings eligible" value={formatCoins(initialSavings)} />
          <SummaryRow label="Virtual interest earned (all time)" value={formatCoins(totalInterest)} />
        </View>
      </View>
    </ScreenContainer>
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
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  chartCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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
    backgroundColor: colors.background,
    borderRadius: 12,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  barFill: {
    width: '100%',
    borderRadius: 12,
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
    borderRadius: 999,
  },
  legendLabel: {
    color: colors.muted,
    fontSize: fontSizes.xs,
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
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
    flexShrink: 1,
  },
  rowValue: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  explainer: {
    backgroundColor: colors.accentLight,
    borderRadius: 18,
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
