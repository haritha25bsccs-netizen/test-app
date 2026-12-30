import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityRow, ScreenHeader, SectionTitle } from '../components';
import { useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  getFinancialSummary,
  spacing,
} from '../utilities';

export function FinancialSummaryScreen() {
  // All values derive from stored transactions and current balances in MoneyContext.
  const { balance, goals, transactions } = useKidFin();
  const summary = getFinancialSummary({ balance, goals, transactions });

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Financial Summary"
          subtitle="Calculated from your real KidFin transactions and balances"
        />

        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Available coins</Text>
          <Text style={styles.heroValue}>{formatCoins(summary.availableCoins)}</Text>
          <Text style={styles.heroNote}>This is your current wallet balance.</Text>
        </View>

        <SectionTitle title="Summary" />
        <View style={styles.grid}>
          <SummaryCard
            label="Total earned"
            value={formatCoins(summary.totalEarned)}
            note="From earning transactions (chores/allowance)"
            tint={colors.successLight}
            valueColor={colors.successDark}
          />
          <SummaryCard
            label="Available coins"
            value={formatCoins(summary.availableCoins)}
            note="Current stored balance"
            tint={colors.primaryLight}
            valueColor={colors.primaryDark}
          />
          <SummaryCard
            label="Total savings"
            value={formatCoins(summary.totalSavings)}
            note="Current coins saved in goals"
            tint={colors.accentLight}
            valueColor={colors.accentDark}
          />
          <SummaryCard
            label="Total spending"
            value={formatCoins(summary.totalSpending)}
            note="From spending transactions"
            tint={colors.warningLight}
            valueColor={colors.warningDark}
          />
          <SummaryCard
            label="Virtual interest"
            value={formatCoins(summary.virtualInterest)}
            note="From interest transactions"
            tint={colors.surface}
            valueColor={colors.successDark}
          />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>How this is calculated</Text>
          <Text style={styles.infoText}>
            Total earned, spending, and virtual interest are calculated from stored transactions (savings transfers and
            parent matches are excluded from spending/earned). Available coins uses your current balance, and total
            savings uses the current saved amount in your goals.
          </Text>
        </View>

        <SectionTitle title="Recent transactions" />
        <View style={styles.list}>
          {transactions.slice(0, 6).map((transaction) => (
            <ActivityRow key={transaction.id} transaction={transaction} />
          ))}
          {transactions.length === 0 ? <Text style={styles.empty}>No transactions yet.</Text> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryCard({
  label,
  value,
  note,
  tint,
  valueColor,
}: {
  label: string;
  value: string;
  note: string;
  tint: string;
  valueColor: string;
}) {
  return (
    <View style={[styles.card, { backgroundColor: tint }]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
      <Text style={styles.note}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.xl },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    padding: spacing.xxl,
    gap: spacing.xs,
  },
  heroLabel: { color: colors.accent, fontSize: fontSizes.sm, fontWeight: '800', textTransform: 'uppercase' },
  heroValue: { color: colors.white, fontSize: fontSizes.hero, fontWeight: '800' },
  heroNote: { color: colors.white, fontSize: fontSizes.sm, opacity: 0.9 },
  grid: { gap: spacing.md },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  label: { color: colors.muted, fontSize: fontSizes.sm, fontWeight: '800', textTransform: 'uppercase' },
  value: { color: colors.text, fontSize: fontSizes.xxl, fontWeight: '800' },
  note: { color: colors.muted, fontSize: fontSizes.sm, lineHeight: 18 },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  infoTitle: { color: colors.text, fontSize: fontSizes.md, fontWeight: '800' },
  infoText: { color: colors.muted, fontSize: fontSizes.sm, lineHeight: 20 },
  list: { gap: spacing.md },
  empty: { color: colors.muted, fontSize: fontSizes.md },
});
