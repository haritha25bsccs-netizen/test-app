import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  ConfirmDialog,
  EmptyState,
  FeedbackBanner,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  SectionTitle,
} from '../components';
import { useAuth, useKidFin } from '../context';
import { colors, fontSizes, formatCoins, spacing } from '../utilities';

const cardAccents = [
  { background: colors.primaryLight, border: colors.primary, badge: colors.accentLight },
  { background: colors.successLight, border: colors.success, badge: colors.warningLight },
  { background: colors.accentLight, border: colors.accent, badge: colors.primaryLight },
  { background: colors.warningLight, border: colors.warning, badge: colors.successLight },
] as const;

type PendingConfirm =
  | { type: 'approve_all' }
  | { type: 'reject_all' }
  | { type: 'reject'; id: string; title: string }
  | null;

export function ParentApprovalScreen() {
  const { user } = useAuth();
  const {
    balance,
    chores,
    approveChore,
    approveAllChores,
    rejectChore,
    rejectAllChores,
    isLoading,
  } = useKidFin();
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const [confirm, setConfirm] = useState<PendingConfirm>(null);

  const pendingChores = chores.filter((chore) => chore.status === 'pending');
  const pendingRewards = pendingChores.reduce((sum, chore) => sum + chore.reward, 0);

  const handleApprove = (id: string, title: string, reward: number) => {
    const approved = approveChore(id);
    setNotice(
      approved
        ? {
            text: `Approved "${title}" — ${formatCoins(reward)} added to ${user?.childName ?? 'your child'}'s coins.`,
            error: false,
          }
        : { text: 'This chore was already reviewed.', error: true },
    );
  };

  const handleReject = (id: string, title: string) => {
    setConfirm(null);
    const rejected = rejectChore(id);
    setNotice(
      rejected
        ? { text: `Rejected "${title}" — returned to the child's To Do list.`, error: false }
        : { text: 'This chore was already reviewed.', error: true },
    );
  };

  const handleApproveAll = () => {
    setConfirm(null);
    const count = approveAllChores();
    setNotice(
      count > 0
        ? {
            text: `Approved ${count} chore${count === 1 ? '' : 's'} — ${formatCoins(pendingRewards)} added to available coins.`,
            error: false,
          }
        : { text: 'No chores waiting for approval.', error: true },
    );
  };

  const handleRejectAll = () => {
    setConfirm(null);
    const count = rejectAllChores();
    setNotice(
      count > 0
        ? { text: `Rejected ${count} chore${count === 1 ? '' : 's'} — returned to To Do.`, error: false }
        : { text: 'No chores waiting for approval.', error: true },
    );
  };

  const confirmCopy = (() => {
    if (!confirm) return null;
    if (confirm.type === 'approve_all') {
      return {
        title: 'Approve all chores?',
        message: `Pay out ${formatCoins(pendingRewards)} for ${pendingChores.length} pending chore${pendingChores.length === 1 ? '' : 's'}?`,
        confirmLabel: 'Approve all',
        destructive: false,
        icon: 'check-decagram-outline' as const,
        onConfirm: handleApproveAll,
      };
    }
    if (confirm.type === 'reject_all') {
      return {
        title: 'Reject all pending chores?',
        message: `All ${pendingChores.length} pending chore${pendingChores.length === 1 ? '' : 's'} will return to the child's To Do list with no reward.`,
        confirmLabel: 'Reject all',
        destructive: true,
        icon: 'close-circle-outline' as const,
        onConfirm: handleRejectAll,
      };
    }
    return {
      title: `Reject "${confirm.title}"?`,
      message: 'This chore will return to the child’s To Do list and no reward will be added.',
      confirmLabel: 'Reject chore',
      destructive: true,
      icon: 'close-circle-outline' as const,
      onConfirm: () => handleReject(confirm.id, confirm.title),
    };
  })();

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingView message="Loading chore approvals..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Parent Approval"
        subtitle="Review submitted chores and pay out rewards"
        icon="clipboard-check-outline"
        tint={colors.warningLight}
        iconColor={colors.warningDark}
      />

      <View style={styles.balanceStrip}>
        <View style={styles.balanceLeft}>
          <MaterialCommunityIcons name="wallet-outline" size={22} color={colors.primaryDark} />
          <View>
            <Text style={styles.balanceLabel}>{user?.childName ?? 'Child'}'s available coins</Text>
            <Text style={styles.balanceAmount}>{formatCoins(balance)}</Text>
          </View>
        </View>
        <View style={styles.pendingBadge}>
          <Text style={styles.pendingBadgeText}>{pendingChores.length} Pending</Text>
        </View>
      </View>

      {notice ? (
        <FeedbackBanner message={notice.text} tone={notice.error ? 'error' : 'success'} />
      ) : null}

      <View>
        <SectionTitle title="Completed chores" />
        {pendingChores.length === 0 ? (
          <EmptyState
            emoji="🎉"
            title="All caught up!"
            description="No completed chores are waiting for approval right now."
            tint={colors.successLight}
          />
        ) : (
          <>
            <View style={styles.bulkRow}>
              <View style={styles.actionCell}>
                <ActionButton
                  label="Approve All"
                  icon="check-all"
                  variant="success"
                  onPress={() => setConfirm({ type: 'approve_all' })}
                />
              </View>
              <View style={styles.actionCell}>
                <ActionButton
                  label="Reject All"
                  icon="close-circle-outline"
                  variant="warning"
                  onPress={() => setConfirm({ type: 'reject_all' })}
                />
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
                        <MaterialCommunityIcons name="clock-alert-outline" size={14} color={colors.warningDark} />
                        <Text style={styles.statusText}>Pending Approval</Text>
                      </View>
                      <View style={styles.rewardPill}>
                        <MaterialCommunityIcons name="hand-coin-outline" size={16} color={colors.successDark} />
                        <Text style={styles.rewardText}>Reward {formatCoins(chore.reward)}</Text>
                      </View>
                    </View>

                    <View style={styles.bulkRow}>
                      <View style={styles.actionCell}>
                        <ActionButton
                          label="Approve"
                          icon="check"
                          variant="success"
                          compact
                          onPress={() => handleApprove(chore.id, chore.title, chore.reward)}
                        />
                      </View>
                      <View style={styles.actionCell}>
                        <ActionButton
                          label="Reject"
                          icon="close"
                          variant="warning"
                          compact
                          onPress={() => setConfirm({ type: 'reject', id: chore.id, title: chore.title })}
                        />
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </View>

      <ConfirmDialog
        visible={Boolean(confirmCopy)}
        title={confirmCopy?.title ?? ''}
        message={confirmCopy?.message ?? ''}
        confirmLabel={confirmCopy?.confirmLabel}
        icon={confirmCopy?.icon}
        destructive={confirmCopy?.destructive}
        onConfirm={confirmCopy?.onConfirm ?? (() => {})}
        onCancel={() => setConfirm(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  balanceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderRadius: 18,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  balanceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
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
  },
  pendingBadge: {
    backgroundColor: colors.warningLight,
    borderRadius: 999,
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
  bulkRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  actionCell: {
    flex: 1,
    minWidth: 135,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  emojiBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: fontSizes.xxl,
  },
  cardInfo: {
    flex: 1,
    minWidth: 130,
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
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.warningLight,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  statusText: {
    color: colors.warningDark,
    fontSize: fontSizes.xs,
    fontWeight: '800',
  },
  rewardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rewardText: {
    color: colors.successDark,
    fontSize: fontSizes.sm,
    fontWeight: '800',
  },
});
