import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  ActivityRow,
  EmptyState,
  LoadingView,
  ProgressTrack,
  ScreenContainer,
  ScreenHeader,
  SectionTitle,
  StatCard,
} from '../components';
import { useAuth, useKidFin } from '../context';
import type { MainStackParamList } from '../navigation/types';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  getChoreCounts,
  getFinancialSummary,
  getGoalProgress,
  getTotalSaved,
  getTransactionKind,
  spacing,
} from '../utilities';

export function ParentDashboardScreen() {
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const { user } = useAuth();
  const { balance, chores, goals, transactions, isLoading } = useKidFin();
  const totalSaved = getTotalSaved(goals);
  const summary = getFinancialSummary({ balance, goals, transactions });
  const counts = getChoreCounts(chores);
  const completedChores = chores.filter((chore) => chore.status === 'approved');
  const spendingTransactions = transactions.filter(
    (transaction) => getTransactionKind(transaction) === 'spent',
  );

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingView message="Loading family overview..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Parent Dashboard"
        subtitle={`A quick look at ${user?.childName ?? 'your child'}'s money progress`}
        icon="account-supervisor-outline"
        tint={colors.primaryLight}
      />

      <View style={styles.familyCard}>
        <View style={styles.familyEmojiBadge}>
          <Text style={styles.familyEmoji}>👨‍👩‍👧</Text>
        </View>
        <View style={styles.familyInfo}>
          <Text style={styles.familyTitle}>{user?.childName ?? 'KidFin explorer'}</Text>
          <Text style={styles.familySubtitle}>Parent: {user?.parentName ?? '—'}</Text>
          <Text style={styles.familyEmail} numberOfLines={1}>
            {user?.email ?? '—'}
          </Text>
        </View>
        <MaterialCommunityIcons name="shield-check-outline" size={24} color={colors.successDark} />
      </View>

      <View>
        <SectionTitle title="Money overview" />
        <View style={styles.statGrid}>
          <StatCard label="Available coins" value={formatCoins(balance)} tint={colors.primaryLight} icon="wallet-outline" iconColor={colors.primaryDark} />
          <StatCard label="Savings" value={formatCoins(totalSaved)} tint={colors.successLight} icon="piggy-bank-outline" iconColor={colors.successDark} />
          <StatCard label="Spending" value={formatCoins(summary.totalSpending)} tint={colors.warningLight} icon="shopping-outline" iconColor={colors.warningDark} />
          <StatCard label="Earned coins" value={formatCoins(summary.totalEarned)} tint={colors.accentLight} icon="star-circle-outline" iconColor={colors.accentDark} />
          <StatCard label="Completed chores" value={`${counts.approved}/${chores.length}`} tint={colors.primaryLight} icon="clipboard-check-outline" iconColor={colors.primaryDark} />
          <StatCard label="Savings goals" value={`${goals.length}`} tint={colors.successLight} icon="target" iconColor={colors.successDark} />
        </View>
      </View>

      <View>
        <SectionTitle title="Parent actions" />
        <View style={styles.actionRow}>
          <View style={styles.actionButton}>
            <ActionButton
              label={`Chore approvals (${counts.pending})`}
              icon="clipboard-check-outline"
              variant="warning"
              onPress={() => navigation.navigate('ParentApproval')}
            />
          </View>
          <View style={styles.actionButton}>
            <ActionButton
              label="Savings matching"
              icon="hand-heart-outline"
              variant="primary"
              onPress={() => navigation.navigate('SavingsMatching')}
            />
          </View>
          <View style={styles.actionButton}>
            <ActionButton
              label="Financial summary"
              icon="chart-box-outline"
              variant="secondary"
              onPress={() => navigation.navigate('FinancialSummary')}
            />
          </View>
        </View>
      </View>

      <View>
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
            <EmptyState
              icon="clipboard-check-outline"
              title="No approved chores yet"
              description="Review submitted chores to reward your child."
              actionLabel="Open approvals"
              onAction={() => navigation.navigate('ParentApproval')}
              compact
            />
          )}
        </View>
      </View>

      <View>
        <SectionTitle title="Savings goals" />
        {goals.length > 0 ? (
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
        ) : (
          <EmptyState
            icon="target"
            title="No savings goals yet"
            description="Goals will appear here once your child creates one."
            compact
          />
        )}
      </View>

      <View>
        <SectionTitle title="Recent spending" />
        {spendingTransactions.length > 0 ? (
          <View style={styles.activityList}>
            {spendingTransactions.slice(0, 4).map((transaction) => (
              <ActivityRow key={transaction.id} transaction={transaction} />
            ))}
          </View>
        ) : (
          <EmptyState
            icon="shopping-outline"
            title="No spending yet"
            description="Purchases will appear here when your child spends coins."
            tint={colors.warningLight}
            compact
          />
        )}
      </View>

      <View>
        <SectionTitle
          title="Recent activity"
          actionLabel={transactions.length > 0 ? 'Full history' : undefined}
          onAction={transactions.length > 0 ? () => navigation.navigate('History') : undefined}
        />
        {transactions.length > 0 ? (
          <View style={styles.activityList}>
            {transactions.slice(0, 5).map((transaction) => (
              <ActivityRow key={transaction.id} transaction={transaction} />
            ))}
          </View>
        ) : (
          <EmptyState icon="history" title="No activity yet" compact />
        )}
      </View>

      <View style={styles.noteCard}>
        <View style={styles.noteHeader}>
          <MaterialCommunityIcons name="sprout" size={20} color={colors.accentDark} />
          <Text style={styles.noteTitle}>Virtual interest earned</Text>
        </View>
        <Text style={styles.noteText}>
          {user?.childName ?? 'Your child'} has earned {formatCoins(summary.virtualInterest)} in
          virtual interest from transactions so far.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  familyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  familyEmojiBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  familyEmoji: { fontSize: fontSizes.title },
  familyInfo: { flex: 1, minWidth: 120, gap: spacing.xs },
  familyTitle: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '800' },
  familySubtitle: { color: colors.muted, fontSize: fontSizes.md },
  familyEmail: { color: colors.muted, fontSize: fontSizes.sm },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  actionButton: { flex: 1, minWidth: 200 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  rowLabel: { color: colors.text, fontSize: fontSizes.md, fontWeight: '700', flexShrink: 1 },
  rowValue: { color: colors.text, fontSize: fontSizes.md, fontWeight: '800' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  listEmoji: { fontSize: fontSizes.lg },
  listText: { flex: 1, color: colors.text, fontSize: fontSizes.md },
  listValue: { color: colors.successDark, fontSize: fontSizes.sm, fontWeight: '800' },
  goalBlock: { gap: spacing.sm },
  activityList: { gap: spacing.md },
  noteCard: {
    backgroundColor: colors.accentLight,
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  noteHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  noteTitle: { color: colors.accentDark, fontSize: fontSizes.md, fontWeight: '800' },
  noteText: { color: colors.text, fontSize: fontSizes.md, lineHeight: 20 },
});
