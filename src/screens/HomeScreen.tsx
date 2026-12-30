import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';

import {
  ActivityRow,
  DashboardCard,
  EmptyState,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  SectionTitle,
  StatCard,
} from '../components';
import { useAuth, useKidFin } from '../context';
import type { MainStackParamList, RootTabParamList } from '../navigation/types';
import { colors, fontSizes, formatCoins, getFinancialSummary, spacing } from '../utilities';

type DashboardNavigation = NavigationProp<RootTabParamList & MainStackParamList>;

const quickActions = [
  {
    title: 'Earn Coins',
    subtitle: 'Do chores, earn coins',
    icon: 'cash-plus' as const,
    accent: colors.successLight,
    iconColor: colors.successDark,
    route: 'Chores' as const,
  },
  {
    title: 'Save Money',
    subtitle: 'Move coins to a goal',
    icon: 'piggy-bank-outline' as const,
    accent: colors.primaryLight,
    iconColor: colors.primaryDark,
    route: 'SaveMoney' as const,
  },
  {
    title: 'Spend Money',
    subtitle: 'Choose a small treat',
    icon: 'shopping-outline' as const,
    accent: colors.warningLight,
    iconColor: colors.warningDark,
    route: 'SpendMoney' as const,
  },
  {
    title: 'My Goals',
    subtitle: 'Track your savings',
    icon: 'target' as const,
    accent: colors.accentLight,
    iconColor: colors.accentDark,
    route: 'Goals' as const,
  },
  {
    title: 'Interest',
    subtitle: 'Earn 5% on new savings',
    icon: 'sprout' as const,
    accent: colors.successLight,
    iconColor: colors.successDark,
    route: 'Interest' as const,
  },
  {
    title: 'Parent Dashboard',
    subtitle: 'See the family overview',
    icon: 'account-supervisor-outline' as const,
    accent: colors.primaryLight,
    iconColor: colors.primaryDark,
    route: 'ParentDashboard' as const,
  },
  {
    title: 'History',
    subtitle: 'See all coin activity',
    icon: 'history' as const,
    accent: colors.accentLight,
    iconColor: colors.accentDark,
    route: 'History' as const,
  },
  {
    title: 'Summary',
    subtitle: 'Totals from your real data',
    icon: 'chart-box-outline' as const,
    accent: colors.successLight,
    iconColor: colors.successDark,
    route: 'FinancialSummary' as const,
  },
];

export function HomeScreen() {
  const navigation = useNavigation<DashboardNavigation>();
  const { user } = useAuth();
  const { balance, goals, transactions, isLoading } = useKidFin();
  const summary = getFinancialSummary({ balance, goals, transactions });

  if (isLoading) {
    return (
      <ScreenContainer edges={['top']}>
        <LoadingView message="Loading your dashboard..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top']}>
      <ScreenHeader
        title={`Hi, ${user?.childName ?? 'friend'} 👋`}
        subtitle="Your KidFin dashboard"
        icon="hand-wave-outline"
        tint={colors.accentLight}
        iconColor={colors.accentDark}
      />

      <View style={styles.hero}>
        <View style={styles.heroDecorOne} />
        <View style={styles.heroDecorTwo} />
        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons name="wallet-outline" size={24} color={colors.primaryDark} />
          </View>
          <Text style={styles.heroLabel}>Available Coins</Text>
        </View>
        <Text style={styles.heroAmount}>{formatCoins(balance)}</Text>
        <View style={styles.heroPill}>
          <MaterialCommunityIcons name="star-outline" size={16} color={colors.white} />
          <Text style={styles.heroPillText}>Keep saving for your goals!</Text>
        </View>
      </View>

      <View style={styles.statGrid}>
        <StatCard
          label="Total Earned Coins"
          value={formatCoins(summary.totalEarned)}
          tint={colors.accentLight}
          icon="star-circle-outline"
          iconColor={colors.accentDark}
          valueColor={colors.accentDark}
        />
        <StatCard
          label="Total Savings"
          value={formatCoins(summary.totalSavings)}
          tint={colors.successLight}
          icon="piggy-bank-outline"
          iconColor={colors.successDark}
          valueColor={colors.successDark}
        />
      </View>

      <View style={styles.interestStrip}>
        <View style={styles.interestLeft}>
          <MaterialCommunityIcons name="sprout" size={22} color={colors.successDark} />
          <Text style={styles.interestLabel}>Virtual interest earned</Text>
        </View>
        <Text style={styles.interestValue}>{formatCoins(summary.virtualInterest)}</Text>
      </View>

      <SectionTitle title="Quick Actions" />
      <View style={styles.actionGrid}>
        {quickActions.map((card) => (
          <DashboardCard
            key={card.title}
            title={card.title}
            subtitle={card.subtitle}
            icon={card.icon}
            accent={card.accent}
            iconColor={card.iconColor}
            onPress={() => navigation.navigate(card.route)}
          />
        ))}
      </View>

      <View>
        <SectionTitle
          title="Recent activity"
          actionLabel={transactions.length > 0 ? 'See all' : undefined}
          onAction={transactions.length > 0 ? () => navigation.navigate('History') : undefined}
        />
        {transactions.length > 0 ? (
          <View style={styles.activityList}>
            {transactions.slice(0, 3).map((transaction) => (
              <ActivityRow key={transaction.id} transaction={transaction} />
            ))}
          </View>
        ) : (
          <EmptyState
            icon="history"
            title="No coin activity yet"
            description="Complete a chore or save your first coins to see activity here."
            actionLabel="Go to Chores"
            onAction={() => navigation.navigate('Chores')}
            compact
          />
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
    gap: spacing.sm,
    overflow: 'hidden',
  },
  heroDecorOne: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    top: -45,
    right: -30,
  },
  heroDecorTwo: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 999,
    backgroundColor: 'rgba(250, 204, 21, 0.18)',
    bottom: -30,
    right: 55,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.whiteOverlay,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.xs,
  },
  heroPillText: {
    color: colors.white,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  interestStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.successLight,
    borderRadius: 16,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.success,
  },
  interestLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  interestLabel: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '700',
    flexShrink: 1,
  },
  interestValue: {
    color: colors.successDark,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  activityList: {
    gap: spacing.md,
  },
});
