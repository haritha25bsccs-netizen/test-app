import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ActionButton,
  ActivityRow,
  ProgressTrack,
  ScreenHeader,
  SectionTitle,
} from '../components';
import { useAuth, useKidFin } from '../context';
import type { MainStackParamList } from '../navigation/types';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  getChoreCounts,
  getGoalProgress,
  getFinancialSummary,
  getTotalSaved,
  spacing,
} from '../utilities';

export function ParentDashboardScreen() {
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const { user } = useAuth();
  const { balance, chores, goals, transactions } = useKidFin();
  const totalSaved = getTotalSaved(goals);
  const summary = getFinancialSummary({ balance, goals, transactions });
  const totalEarned = summary.totalEarned;
  const totalSpent = summary.totalSpending;
  const counts = getChoreCounts(chores);
  const completedChores = chores.filter((chore) => chore.status === 'approved');
  const spendingTransactions = transactions.filter((transaction) => transaction.amount < 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Parent Dashboard"
          subtitle={`A quick look at ${user?.childName ?? 'your child'}'s money progress`}
        />

        <View style={styles.familyCard}>
          <Text style={styles.familyEmoji}>👨‍👩‍👧</Text>
          <View style={styles.familyInfo}>
            <Text style={styles.familyTitle}>{user?.childName ?? 'KidFin explorer'}</Text>
            <Text style={styles.familySubtitle}>Parent: {user?.parentName ?? '—'}</Text>
            <Text style={styles.familyEmail} numberOfLines={1}>
              {user?.email ?? '—'}
            </Text>
          </View>
        </View>

        <SectionTitle title="Money overview" />
        <View style={styles.statGrid}>
          <StatCard label="Available coins" value={formatCoins(balance)} tint={colors.primaryLight} />
          <StatCard label="Savings" value={formatCoins(totalSaved)} tint={colors.successLight} />
          <StatCard label="Spending" value={formatCoins(totalSpent)} tint={colors.warningLight} />
          <StatCard label="Earned coins" value={formatCoins(totalEarned)} tint={colors.accentLight} />
          <StatCard label="Completed chores" value={`${counts.approved}/${chores.length}`} tint={colors.primaryLight} />
          <StatCard label="Savings goals" value={`${goals.length}`} tint={colors.successLight} />
        </View>

        <SectionTitle title="Parent actions" />
        <View style={styles.actionRow}>
          <View style={styles.actionButton}>
            <ActionButton
              label={`Chore approvals (${counts.pending})`}
              variant="warning"
              onPress={() => navigation.navigate('ParentApproval')}
            />
          </View>
          <View style={styles.actionButton}>
            <ActionButton
              label="Savings matching"
              variant="primary"
              onPress={() => navigation.navigate('SavingsMatching')}
            />
          </View>
          <View style={styles.actionButton}>
            <ActionButton
              label="Financial summary"
              variant="secondary"
              onPress={() => navigation.navigate('FinancialSummary')}
            />
          </View>
        </View>

        <SectionTitle title="Completed chores" />
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Approved</Text>
            <Text style={styles.rowValue}>{counts.approved} / {chores.length}</Text>
          </View>
          <ProgressTrack progress={chores.length ? Math.round((counts.approved / chores.length) * 100) : 0} />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Pending approval</Text>
            <Text style={styles.rowValue}>{counts.pending}</Text>
          </View>
          {completedChores.length > 0 ? (
            completedChores.slice(0, 4).map((chore) => (
              <View key={chore.id} style={styles.listRow}>
                <Text style={styles.listEmoji}>{chore.emoji}</Text>
                <Text style={styles.listText}>{chore.title}</Text>
                <Text style={styles.listValue}>+{formatCoins(chore.reward)}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.empty}>No approved chores yet.</Text>
          )}
        </View>

        <SectionTitle title="Savings goals" />
        <View style={styles.card}>
          {goals.map((goal) => (
            <View key={goal.id} style={styles.goalBlock}>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>
                  {goal.emoji} {goal.title}
                </Text>
                <Text style={styles.rowValue}>
                  {formatCoins(goal.saved)} / {formatCoins(goal.target)}
                </Text>
              </View>
              <ProgressTrack progress={getGoalProgress(goal)} />
            </View>
          ))}
        </View>

        <SectionTitle title="Recent spending" />
        <View style={styles.activityList}>
          {spendingTransactions.length > 0 ? (
            spendingTransactions.slice(0, 4).map((transaction) => (
              <ActivityRow key={transaction.id} transaction={transaction} />
            ))
          ) : (
            <Text style={styles.empty}>No spending yet.</Text>
          )}
        </View>

        <SectionTitle title="Recent activity" />
        <View style={styles.activityList}>
          {transactions.slice(0, 5).map((transaction) => (
            <ActivityRow key={transaction.id} transaction={transaction} />
          ))}
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>Virtual interest earned</Text>
          <Text style={styles.noteText}>
            {user?.childName ?? 'Your child'} has earned {formatCoins(summary.virtualInterest)} in virtual interest from transactions so far.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ label, value, tint }: { label: string; value: string; tint: string }) {
  return (
    <View style={[styles.statCard, { backgroundColor: tint }]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.xl },
  familyCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  familyEmoji: { fontSize: fontSizes.title },
  familyInfo: { flex: 1, gap: spacing.xs },
  familyTitle: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '800' },
  familySubtitle: { color: colors.muted, fontSize: fontSizes.md },
  familyEmail: { color: colors.muted, fontSize: fontSizes.sm },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  statCard: { width: '48%', borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.xs, borderWidth: 1, borderColor: colors.border },
  statLabel: { color: colors.muted, fontSize: fontSizes.sm, fontWeight: '700', textTransform: 'uppercase' },
  statValue: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '800' },
  actionRow: { gap: spacing.md },
  actionButton: { width: '100%' },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  rowLabel: { color: colors.text, fontSize: fontSizes.md, fontWeight: '700', flexShrink: 1 },
  rowValue: { color: colors.text, fontSize: fontSizes.md, fontWeight: '800' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  listEmoji: { fontSize: fontSizes.lg },
  listText: { flex: 1, color: colors.text, fontSize: fontSizes.md },
  listValue: { color: colors.successDark, fontSize: fontSizes.sm, fontWeight: '800' },
  goalBlock: { gap: spacing.sm },
  activityList: { gap: spacing.md },
  empty: { color: colors.muted, fontSize: fontSizes.md },
  noteCard: { backgroundColor: colors.accentLight, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.xs, borderWidth: 1, borderColor: colors.accent },
  noteTitle: { color: colors.accentDark, fontSize: fontSizes.md, fontWeight: '800' },
  noteText: { color: colors.text, fontSize: fontSizes.md, lineHeight: 20 },
});



