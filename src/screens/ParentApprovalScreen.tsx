import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, ScreenHeader, SectionTitle } from '../components';
import { useAuth, useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  spacing,
} from '../utilities';

const cardAccents = [
  { background: colors.primaryLight, border: colors.primary, badge: colors.accentLight },
  { background: colors.successLight, border: colors.success, badge: colors.warningLight },
  { background: colors.accentLight, border: colors.accent, badge: colors.primaryLight },
  { background: colors.warningLight, border: colors.warning, badge: colors.successLight },
] as const;

export function ParentApprovalScreen() {
  const { user } = useAuth();
  const {
    balance,
    chores,
    approveChore,
    approveAllChores,
    rejectChore,
    rejectAllChores,
  } = useKidFin();
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);

  const pendingChores = chores.filter((chore) => chore.status === 'pending');
  const pendingRewards = pendingChores.reduce((sum, chore) => sum + chore.reward, 0);

  const handleApprove = (id: string, title: string, reward: number) => {
    const approved = approveChore(id);
    setNotice(
      approved
        ? { text: `Approved "${title}" — ${formatCoins(reward)} added to ${user?.childName ?? 'your child'}'s coins.`, error: false }
        : { text: 'This chore was already reviewed.', error: true },
    );
  };

  const handleReject = (id: string, title: string) => {
    const rejected = rejectChore(id);
    setNotice(
      rejected
        ? { text: `Rejected "${title}" — returned to the child's To Do list.`, error: false }
        : { text: 'This chore was already reviewed.', error: true },
    );
  };

  const handleApproveAll = () => {
    const count = approveAllChores();
    setNotice(
      count > 0
        ? { text: `Approved ${count} chore${count === 1 ? '' : 's'} — ${formatCoins(pendingRewards)} added to available coins.`, error: false }
        : { text: 'No chores waiting for approval.', error: true },
    );
  };

  const handleRejectAll = () => {
    const count = rejectAllChores();
    setNotice(
      count > 0
        ? { text: `Rejected ${count} chore${count === 1 ? '' : 's'} — returned to To Do.`, error: false }
        : { text: 'No chores waiting for approval.', error: true },
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Parent Approval"
          subtitle="Review submitted chores and pay out rewards"
        />

        <View style={styles.balanceStrip}>
          <View>
            <Text style={styles.balanceLabel}>{user?.childName ?? 'Child'}'s available coins</Text>
            <Text style={styles.balanceAmount}>{formatCoins(balance)}</Text>
          </View>
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingBadgeText}>{pendingChores.length} Pending</Text>
          </View>
        </View>

        {notice ? (
          <View
            style={[
              styles.notice,
              { backgroundColor: notice.error ? colors.negativeLight : colors.successLight },
            ]}
          >
            <Text
              style={[styles.noticeText, notice.error && styles.noticeError]}
              accessibilityRole="alert"
            >
              {notice.text}
            </Text>
          </View>
        ) : null}

        <SectionTitle title="Completed chores" />
        {pendingChores.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🎉</Text>
            <Text style={styles.emptyTitle}>All caught up!</Text>
            <Text style={styles.emptyBody}>
              No completed chores are waiting for approval right now.
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.bulkRow}>
              <View style={styles.actionCell}>
                <ActionButton
                  label="Approve All"
                  variant="success"
                  onPress={handleApproveAll}
                />
              </View>
              <View style={styles.actionCell}>
                <ActionButton label="Reject All" variant="warning" onPress={handleRejectAll} />
              </View>
            </View>

            <View style={styles.list}>
              {pendingChores.map((chore, index) => {
                const accent = cardAccents[index % cardAccents.length];
                return (
                  <View
                    key={chore.id}
                    style={[
                      styles.card,
                      { backgroundColor: accent.background, borderColor: accent.border },
                    ]}
                  >
                    <View style={styles.cardHeader}>
                      <View style={[styles.emojiBadge, { backgroundColor: accent.badge }]}>
                        <Text style={styles.emoji}>{chore.emoji}</Text>
                      </View>
                      <View style={styles.cardInfo}>
                        <Text style={styles.title}>{chore.title}</Text>
                        <Text style={styles.description}>{chore.description}</Text>
                      </View>
                    </View>

                    <View style={styles.rewardRow}>
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusText}>Pending Approval</Text>
                      </View>
                      <Text style={styles.rewardText}>Reward {formatCoins(chore.reward)}</Text>
                    </View>

                    <View style={styles.bulkRow}>
                      <View style={styles.actionCell}>
                        <ActionButton
                          label="Approve"
                          variant="success"
                          onPress={() => handleApprove(chore.id, chore.title, chore.reward)}
                        />
                      </View>
                      <View style={styles.actionCell}>
                        <ActionButton
                          label="Reject"
                          variant="warning"
                          onPress={() => handleReject(chore.id, chore.title)}
                        />
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}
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
    gap: spacing.lg,
  },
  balanceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    gap: spacing.sm,
  },
  balanceLabel: {
    color: colors.primaryDark,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
  balanceAmount: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  pendingBadge: {
    backgroundColor: colors.warningLight,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  pendingBadgeText: {
    color: colors.warningDark,
    fontSize: fontSizes.sm,
    fontWeight: '800',
  },
  notice: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.success,
  },
  noticeText: {
    color: colors.successDark,
    fontSize: fontSizes.sm,
    fontWeight: '700',
    lineHeight: 18,
  },
  noticeError: {
    color: colors.negative,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyEmoji: {
    fontSize: fontSizes.hero,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '800',
  },
  emptyBody: {
    color: colors.muted,
    fontSize: fontSizes.md,
    textAlign: 'center',
    lineHeight: 20,
  },
  bulkRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionCell: {
    flex: 1,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  emojiBadge: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: fontSizes.xxl,
  },
  cardInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },
  description: {
    color: colors.muted,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  statusBadge: {
    backgroundColor: colors.warningLight,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  statusText: {
    color: colors.warningDark,
    fontSize: fontSizes.xs,
    fontWeight: '800',
  },
  rewardText: {
    color: colors.successDark,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
});
