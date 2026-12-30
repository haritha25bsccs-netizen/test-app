import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityRow, DashboardCard, ScreenHeader, SectionTitle } from '../components';
import { useAuth, useKidFin } from '../context';
import type { MainStackParamList, RootTabParamList } from '../navigation/types';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  getFinancialSummary,
  spacing,
} from '../utilities';

type DashboardNavigation = NavigationProp<RootTabParamList & MainStackParamList>;

const cardRows = [
  [
    {
      title: 'Earn Coins',
      subtitle: 'Do chores, earn coins',
      icon: 'cash-plus' as const,
      accent: colors.successLight,
      route: 'Chores' as const,
    },
    {
      title: 'Save Money',
      subtitle: 'Move coins to a goal',
      icon: 'piggy-bank-outline' as const,
      accent: colors.primaryLight,
      route: 'SaveMoney' as const,
    },
  ],
  [
    {
      title: 'Spend Money',
      subtitle: 'Choose a small treat',
      icon: 'shopping-outline' as const,
      accent: colors.warningLight,
      route: 'SpendMoney' as const,
    },
    {
      title: 'My Goals',
      subtitle: 'Track your savings',
      icon: 'target' as const,
      accent: colors.accentLight,
      route: 'Goals' as const,
    },
  ],
  [
    {
      title: 'Interest',
      subtitle: 'Earn 5% on new savings',
      icon: 'sprout' as const,
      accent: colors.successLight,
      route: 'Interest' as const,
    },
    {
      title: 'Parent Dashboard',
      subtitle: 'See the family overview',
      icon: 'account-supervisor-outline' as const,
      accent: colors.primaryLight,
      route: 'ParentDashboard' as const,
    },
  ],
  [
    {
      title: 'History',
      subtitle: 'See all coin activity',
      icon: 'history' as const,
      accent: colors.accentLight,
      route: 'History' as const,
    },
    {
      title: 'Summary',
      subtitle: 'Totals from your real data',
      icon: 'chart-box-outline' as const,
      accent: colors.successLight,
      route: 'FinancialSummary' as const,
    },
  ],
];

export function HomeScreen() {
  const navigation = useNavigation<DashboardNavigation>();
  const { user } = useAuth();
  const { balance, goals, transactions } = useKidFin();
  const summary = getFinancialSummary({ balance, goals, transactions });
  const totalSaved = summary.totalSavings;
  const totalEarned = summary.totalEarned;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title={`Hi, ${user?.childName ?? 'friend'} 👋`}
          subtitle="Your KidFin dashboard"
        />

        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Available Coins</Text>
          <Text style={styles.heroAmount}>{formatCoins(balance)}</Text>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillText}>Keep saving for your goals!</Text>
          </View>
        </View>

        <View style={styles.stats}>
          <View style={[styles.statCard, { borderColor: colors.accent }]}>
            <Text style={styles.statLabel}>Total Earned Coins</Text>
            <Text style={styles.statValue}>{formatCoins(totalEarned)}</Text>
          </View>
          <View style={[styles.statCard, { borderColor: colors.success }]}>
            <Text style={styles.statLabel}>Total Savings</Text>
            <Text style={styles.statValue}>{formatCoins(totalSaved)}</Text>
          </View>
        </View>
        <View style={styles.interestStrip}>
          <Text style={styles.interestLabel}>Interest earned so far</Text>
          <Text style={styles.interestValue}>{formatCoins(summary.virtualInterest)}</Text>
        </View>

        <SectionTitle title="Quick Actions" />
        <View style={styles.cardGrid}>
          {cardRows.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.cardRow}>
              {row.map((card) => (
                <DashboardCard
                  key={card.title}
                  title={card.title}
                  subtitle={card.subtitle}
                  icon={card.icon}
                  accent={card.accent}
                  onPress={() => navigation.navigate(card.route)}
                />
              ))}
            </View>
          ))}
        </View>

        <SectionTitle title="Recent activity" />
        <View style={styles.activityList}>
          {transactions.slice(0, 3).map((transaction) => (
            <ActivityRow key={transaction.id} transaction={transaction} />
          ))}
        </View>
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
    gap: spacing.xl,
  },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    padding: spacing.xxl,
    gap: spacing.sm,
  },
  heroLabel: {
    color: colors.accent,
    fontSize: fontSizes.sm,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  heroAmount: {
    color: colors.onPrimary,
    fontSize: fontSizes.hero,
    fontWeight: '800',
  },
  heroPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.whiteOverlay,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.xs,
  },
  heroPillText: {
    color: colors.white,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
  },
  statLabel: {
    color: colors.muted,
    fontSize: fontSizes.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  statValue: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '800',
  },
  interestStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.successLight,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  interestLabel: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  interestValue: {
    color: colors.successDark,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },
  cardGrid: {
    gap: spacing.md,
  },
  cardRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  activityList: {
    gap: spacing.md,
  },
});



