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
  getTotalEarned,
  getTotalSaved,
  spacing,
} from '../utilities';

export function ParentDashboardScreen() {
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const { user } = useAuth();
  const { balance, chores, goals, transactions, totalInterest } = useKidFin();
  const totalSaved = getTotalSaved(goals);
  const totalEarned = getTotalEarned(transactions);
  const counts = getChoreCounts(chores);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Parent Dashboard"
          subtitle="A quick look at your child's progress"
        />

        <View style={styles.familyCard}>
          <Text style={styles.familyEmoji}>👨‍👩‍👧</Text>
          <View style={styles.familyInfo}>
            <Text style={styles.familyTitle}>{user?.childName ?? 'KidFin explorer'}</Text>
            <Text style={styles.familySubtitle}>
              Parent: {user?.parentName ?? '—'}
            </Text>
            <Text style={styles.familyEmail} numberOfLines={1}>
              {user?.email ?? '—'}
            </Text>
          </View>
        </View>

        <SectionTitle title="Money overview" />
        <View style={styles.statGrid}>
          <StatCard label="Available" value={formatCoins(balance)} tint={colors.primaryLight} />
          <StatCard label="Total earned" value={formatCoins(totalEarned)} tint={colors.accentLight} />
          <StatCard label="Total savings" value={formatCoins(totalSaved)} tint={colors.successLight} />
          <StatCard label="Interest paid" value={formatCoins(totalInterest)} tint={colors.warningLight} />
        </View>

        <SectionTitle title="Chores" />
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Approved</Text>
            <Text style={styles.rowValue}>
              {counts.approved} / {chores.length}
            </Text>
          </View>
          <ProgressTrack
            progress={chores.length ? Math.round((counts.approved / chores.length) * 100) : 0}
          />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Pending Approval</Text>
            <Text style={styles.rowValue}>{counts.pending}</Text>
          </View>
        </View>

        <ActionButton
          label={`Review Completed Chores (${counts.pending})`}
          variant="warning"
          onPress={() => navigation.navigate('ParentApproval')}
        />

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

        <SectionTitle title="Recent activity" />
        <View style={styles.activityList}>
          {transactions.slice(0, 5).map((transaction) => (
            <ActivityRow key={transaction.id} transaction={transaction} />
          ))}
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
  familyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  familyEmoji: {
    fontSize: fontSizes.title,
  },
  familyInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  familyTitle: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '800',
  },
  familySubtitle: {
    color: colors.muted,
    fontSize: fontSizes.md,
  },
  familyEmail: {
    color: colors.muted,
    fontSize: fontSizes.sm,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    width: '48%',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statLabel: {
    color: colors.muted,
    fontSize: fontSizes.sm,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  statValue: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '800',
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
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '700',
    flexShrink: 1,
  },
  rowValue: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  goalBlock: {
    gap: spacing.sm,
  },
  activityList: {
    gap: spacing.md,
  },
});
