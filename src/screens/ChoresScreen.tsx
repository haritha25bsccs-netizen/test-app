import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, ScreenHeader, SectionTitle } from '../components';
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

const statusStyles: Record<ChoreStatus, { label: string; background: string; text: string }> = {
  todo: { label: 'To Do', background: colors.primaryLight, text: colors.primaryDark },
  pending: {
    label: 'Pending Approval',
    background: colors.warningLight,
    text: colors.warningDark,
  },
  approved: { label: 'Approved ✓', background: colors.successLight, text: colors.successDark },
};

export function ChoresScreen() {
  const { chores, submitChore, submitAllChores } = useKidFin();
  const [notice, setNotice] = useState<string | null>(null);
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
    const submitted = submitAllChores();
    if (submitted > 0) {
      setNotice(
        `${submitted} chore${submitted === 1 ? '' : 's'} sent for approval! No need to submit again.`,
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Chores" subtitle="Finish chores and earn reward coins" />

        <View style={styles.summary}>
          <MaterialCommunityIcons name="star-circle-outline" size={22} color={colors.accentDark} />
          <Text style={styles.summaryText}>
            {counts.todo > 0
              ? `${counts.todo} chore${counts.todo === 1 ? '' : 's'} to complete`
              : 'All chores submitted — great work!'}
          </Text>
        </View>

        <View style={styles.countRow}>
          <CountPill label="To Do" count={counts.todo} background={colors.primaryLight} />
          <CountPill
            label="Pending Approval"
            count={counts.pending}
            background={colors.warningLight}
          />
          <CountPill label="Approved" count={counts.approved} background={colors.successLight} />
        </View>

        <ActionButton
          label="Complete All Chores"
          onPress={handleSubmitAll}
          disabled={counts.todo === 0}
        />

        {notice ? (
          <View style={styles.notice}>
            <Text style={styles.noticeText} accessibilityRole="alert">
              {notice}
            </Text>
          </View>
        ) : null}

        <SectionTitle title="Your chore list" />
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
                    <Text style={[styles.statusText, { color: status.text }]}>
                      {status.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.rewardPill}>
                    <Text style={styles.rewardText}>Reward {formatCoins(chore.reward)}</Text>
                  </View>
                  <ActionButton
                    label={
                      isTodo ? 'Complete Chore' : isPending ? 'Pending Approval' : 'Approved ✓'
                    }
                    variant={isTodo ? 'success' : 'secondary'}
                    disabled={!isTodo}
                    onPress={() => handleSubmit(chore.id, chore.title)}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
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
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.lg,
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
    gap: spacing.sm,
  },
  countPill: {
    flex: 1,
    alignItems: 'center',
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  countValue: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '800',
  },
  countLabel: {
    color: colors.muted,
    fontSize: fontSizes.xs,
    fontWeight: '700',
    textAlign: 'center',
  },
  notice: {
    backgroundColor: colors.successLight,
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
  statusBadge: {
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    maxWidth: 110,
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
    gap: spacing.sm,
  },
  rewardPill: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.pill,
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
