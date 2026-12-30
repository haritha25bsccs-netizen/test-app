import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';

import { ActivityRow, EmptyState, LoadingView, ScreenContainer, ScreenHeader, SectionTitle, StatCard } from '../components';
import { useKidFin } from '../context';
import type { MainStackParamList } from '../navigation/types';
import {
  colors,
  fontSizes,
  formatCoins,
  getFinancialSummary,
  spacing,
} from '../utilities';

export function FinancialSummaryScreen() {
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  // All values derive from stored transactions and current balances in MoneyContext.
  const { balance, goals, transactions, isLoading } = useKidFin();
  const summary = getFinancialSummary({ balance, goals, transactions });

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingView message="Calculating your summary..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Financial Summary"
        subtitle="Calculated from your real KidFin transactions and balances"
        icon="chart-box-outline"
        tint={colors.successLight}
        iconColor={colors.successDark}
      />

      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <MaterialCommunityIcons name="wallet-outline" size={22} color={colors.primaryDark} />
          <Text style={styles.heroLabel}>Available coins</Text>
        </View>
        <Text style={styles.heroValue}>{formatCoins(summary.availableCoins)}</Text>
        <Text style={styles.heroNote}>This is your current wallet balance.</Text>
      </View>

      <View>
        <SectionTitle title="Summary" />
        <View style={styles.grid}>
          <StatCard
            label="Total earned"
            value={formatCoins(summary.totalEarned)}
            note="From earning transactions (chores/allowance)"
            tint={colors.successLight}
            icon="star-circle-outline"
            iconColor={colors.successDark}
            valueColor={colors.successDark}
          />
          <StatCard
            label="Available coins"
            value={formatCoins(summary.availableCoins)}
            note="Current stored balance"
            tint={colors.primaryLight}
            icon="wallet-outline"
            iconColor={colors.primaryDark}
            valueColor={colors.primaryDark}
          />
          <StatCard
            label="Total savings"
            value={formatCoins(summary.totalSavings)}
            note="Current coins saved in goals"
            tint={colors.accentLight}
            icon="piggy-bank-outline"
            iconColor={colors.accentDark}
            valueColor={colors.accentDark}
          />
          <StatCard
            label="Total spending"
            value={formatCoins(summary.totalSpending)}
            note="From spending transactions"
            tint={colors.warningLight}
            icon="shopping-outline"
            iconColor={colors.warningDark}
            valueColor={colors.warningDark}
          />
          <StatCard
            label="Virtual interest"
            value={formatCoins(summary.virtualInterest)}
            note="From interest transactions"
            tint={colors.surface}
            icon="sprout"
            iconColor={colors.successDark}
            valueColor={colors.successDark}
          />
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoHeader}>
          <MaterialCommunityIcons name="information-outline" size={20} color={colors.primaryDark} />
          <Text style={styles.infoTitle}>How this is calculated</Text>
        </View>
        <Text style={styles.infoText}>
          Total earned, spending, and virtual interest are calculated from stored transactions
          (savings transfers and parent matches are excluded from spending/earned). Available coins
          uses your current balance, and total savings uses the current saved amount in your goals.
        </Text>
      </View>

      <View>
        <SectionTitle
          title="Recent transactions"
          actionLabel={transactions.length > 0 ? 'See history' : undefined}
          onAction={transactions.length > 0 ? () => navigation.navigate('History') : undefined}
        />
        {transactions.length > 0 ? (
          <View style={styles.list}>
            {transactions.slice(0, 6).map((transaction) => (
              <ActivityRow key={transaction.id} transaction={transaction} />
            ))}
          </View>
        ) : (
          <EmptyState icon="history" title="No transactions yet" compact />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    borderRadius: 24,
    padding: spacing.xxl,
    gap: spacing.xs,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroLabel: {
    color: colors.accent,
    fontSize: fontSizes.sm,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  heroValue: { color: colors.white, fontSize: fontSizes.hero, fontWeight: '800' },
  heroNote: { color: colors.white, fontSize: fontSizes.sm, opacity: 0.9 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  infoHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  infoTitle: { color: colors.text, fontSize: fontSizes.md, fontWeight: '800' },
  infoText: { color: colors.muted, fontSize: fontSizes.sm, lineHeight: 20 },
  list: { gap: spacing.md },
});
