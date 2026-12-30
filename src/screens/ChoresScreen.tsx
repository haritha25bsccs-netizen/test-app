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
import { useKidFin } from '../context';
import type { ChoreStatus } from '../context/types';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  getChoreCounts,
  spacing,
} from '../utilities';

const cardAccents = [
  { background: colors.primaryLight, border: colors.primary, badge: colors.accentLight },
  { background: colors.successLight, border: colors.success, badge: colors.warningLight },
  { background: colors.accentLight, border: colors.accent, badge: colors.primaryLight },
  { background: colors.warningLight, border: colors.warning, badge: colors.successLight },
] as const;

type StatusIcon = 'clock-outline' | 'clock-alert-outline' | 'check-decagram-outline';

const statusStyles: Record<ChoreStatus, { label: string; background: string; text: string; icon: StatusIcon }> = {
  todo: {
    label: 'To Do',
    background: colors.primaryLight,
    text: colors.primaryDark,
    icon: 'clock-outline',
  },
  pending: {
    label: 'Pending Approval',
    background: colors.warningLight,
    text: colors.warningDark,
    icon: 'clock-alert-outline',
  },
  approved: {
    label: 'Approved ✓',
    background: colors.successLight,
    text: colors.successDark,
    icon: 'check-decagram-outline',
  },
};

export function ChoresScreen() {
  const { chores, submitChore, submitAllChores, isLoading } = useKidFin();
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const counts = getChoreCounts(chores);

  const handleSubmit = (id: string, title: string) => {
    const submitted = submitChore(id);
    setNotice(
      submitted
        ? `${title} is now Pending Approval. Your parent can review it on the Parent Approval screen.`
        : 'That chore has already been submitted.',
    );
  };

  const handleSubmitAll = () => {
    setConfirmAll(false);
    const submitted = submitAllChores();
    if (submitted > 0) {
      setNotice(
        `${submitted} chore${submitted === 1 ? '' : 's'} sent for approval! No need to submit again.`,
      );
    } else {
      setNotice('No chores are waiting to be submitted.');
    }
  };

  if (isLoading) {
    return (
      <ScreenContainer edges={['top']}>
        <LoadingView message="Loading your chores..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top']}>
      <ScreenHeader
        title="Chores"
        subtitle="Finish chores and earn reward coins"
        icon="clipboard-check-outline"
        tint={colors.successLight}
        iconColor={colors.successDark}
      />

      <View style={styles.summary}>
        <MaterialCommunityIcons name="star-circle-outline" size={24} color={colors.accentDark} />
        <Text style={styles.summaryText}>
          {counts.todo > 0
            ? `${counts.todo} chore${counts.todo === 1 ? '' : 's'} to complete`
            : 'All chores submitted — great work!'}
        </Text>
      </View>

      <View style={styles.countRow}>
        <CountPill label="To Do" count={counts.todo} background={colors.primaryLight} />
        <CountPill label="Pending" count={counts.pending} background={colors.warningLight} />
        <CountPill label="Approved" count={counts.approved} background={colors.successLight} />
      </View>

      <ActionButton
        label="Complete All Chores"
        icon="check-all"
        variant="success"
        onPress={() => setConfirmAll(true)}
        disabled={counts.todo === 0}
      />

      {notice ? <FeedbackBanner message={notice} tone="success" /> : null}

      <View>
        <SectionTitle title="Your chore list" />
        {chores.length === 0 ? (
          <EmptyState
            icon="clipboard-text-outline"
            title="No chores right now"
            description="Check back later for new ways to earn coins."
          />
        ) : (
          <View style={styles.list}>
            {chores.map((chore, index) => {
              const accent = cardAccents[index % cardAccents.length];
              const status = statusStyles[chore.status];
              const isTodo = chore.status === 'todo';
              const isPending = chore.status === 'pending';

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
                    <View style={[styles.statusBadge, { backgroundColor: status.background }]}>
                      <MaterialCommunityIcons
                        name={status.icon}
                        size={12}
                        color={status.text}
                      />
                      <Text style={[styles.statusText, { color: status.text }]}>
                        {status.label}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <View style={styles.rewardPill}>
                      <MaterialCommunityIcons name="hand-coin-outline" size={16} color={colors.successDark} />
                      <Text style={styles.rewardText}>Reward {formatCoins(chore.reward)}</Text>
                    </View>
                    <View style={styles.buttonWrap}>
                      <ActionButton
                        label={
                          isTodo ? 'Complete Chore' : isPending ? 'Pending Approval' : 'Approved ✓'
                        }
                        icon={isTodo ? 'check' : isPending ? 'clock-outline' : 'check-circle-outline'}
                        variant={isTodo ? 'success' : 'secondary'}
                        compact
                        disabled={!isTodo}
                        onPress={() => handleSubmit(chore.id, chore.title)}
                      />
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <ConfirmDialog
        visible={confirmAll}
        title="Send all chores for approval?"
        message={`${counts.todo} chore${counts.todo === 1 ? '' : 's'} will be marked Pending Approval so your parent can review them.`}
        confirmLabel="Send for approval"
        icon="clipboard-check-outline"
        onConfirm={handleSubmitAll}
        onCancel={() => setConfirmAll(false)}
      />
    </ScreenContainer>
  );
}

function CountPill({
  label,
  count,
  background,
}: {
  label: string;
  count: number;
  background: string;
}) {
  return (
    <View style={[styles.countPill, { backgroundColor: background }]}>
      <Text style={styles.countValue}>{count}</Text>
      <Text style={styles.countLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.accentLight,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  summaryText: {
    flex: 1,
    color: colors.accentDark,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  countRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  countPill: {
    flex: 1,
    minWidth: 90,
    alignItems: 'center',
    borderRadius: 14,
    paddingVertical: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  countValue: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '800',
  },
  countLabel: {
    color: colors.muted,
    fontSize: fontSizes.xs,
    fontWeight: '800',
    textAlign: 'center',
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
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  statusText: {
    fontSize: fontSizes.xs,
    fontWeight: '800',
    textAlign: 'center',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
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
  buttonWrap: {
    minWidth: 150,
    flexShrink: 1,
  },
});
