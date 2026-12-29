import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityRow, BalanceCard, ScreenHeader, SectionTitle } from '../components';
import { useAuth, useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  getRemainingChores,
  getTotalEarned,
  getTotalSaved,
  spacing,
} from '../utilities';

const statAccents = [colors.accentLight, colors.warningLight, colors.successLight];
const statInks = [colors.accentDark, colors.warningDark, colors.successDark];

export function HomeScreen() {
  const { user } = useAuth();
  const { balance, chores, goals, transactions } = useKidFin();
  const choresLeft = getRemainingChores(chores);
  const totalSaved = getTotalSaved(goals);
  const totalEarned = getTotalEarned(transactions);

  const stats = [
    { icon: 'check-circle-outline' as const, value: String(choresLeft), label: 'Chores left' },
    { icon: 'piggy-bank-outline' as const, value: String(goals.length), label: 'Savings goals' },
    { icon: 'trending-up' as const, value: `$${totalEarned.toFixed(0)}`, label: 'Total earned' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={`Hi, ${user?.childName ?? 'friend'} 👋`} subtitle="Your money at a glance" />
        <BalanceCard balance={balance} totalSaved={totalSaved} />

        <View style={styles.stats}>
          {stats.map((stat, index) => (
            <View key={stat.label} style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: statAccents[index], },
                ]}
              >
                <MaterialCommunityIcons
                  name={stat.icon}
                  size={20}
                  color={statInks[index]}
                />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <SectionTitle title="Recent activity" />
        <View style={styles.activityList}>
          {transactions.slice(0, 4).map((transaction) => (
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
    borderColor: colors.border,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  statLabel: {
    color: colors.muted,
    fontSize: fontSizes.xs,
    fontWeight: '700',
  },
  activityList: {
    gap: spacing.md,
  },
});
