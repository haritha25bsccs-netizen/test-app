import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState, LoadingView, ScreenContainer, ScreenHeader, SectionTitle, StatCard } from '../components';
import { useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  formatDateTime,
  formatSignedCoins,
  getTransactionKind,
  spacing,
  type TransactionKind,
} from '../utilities';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
type Filter = 'all' | TransactionKind;

const FILTERS: { key: Filter; label: string; icon: IconName }[] = [
  { key: 'all', label: 'All', icon: 'format-list-bulleted' },
  { key: 'earned', label: 'Earned', icon: 'star-circle-outline' },
  { key: 'saved', label: 'Saved', icon: 'piggy-bank-outline' },
  { key: 'spent', label: 'Spent', icon: 'shopping-outline' },
  { key: 'interest', label: 'Interest', icon: 'sprout' },
  { key: 'parent_match', label: 'Parent match', icon: 'hand-heart-outline' },
  { key: 'refund', label: 'Refund', icon: 'undo-variant' },
];

const kindMeta: Record<TransactionKind, { label: string; icon: IconName; bg: string; text: string }> = {
  earned: { label: 'Earned', icon: 'star-circle-outline', bg: colors.successLight, text: colors.successDark },
  saved: { label: 'Saved', icon: 'piggy-bank-outline', bg: colors.primaryLight, text: colors.primaryDark },
  spent: { label: 'Spent', icon: 'shopping-outline', bg: colors.warningLight, text: colors.warningDark },
  interest: { label: 'Interest', icon: 'sprout', bg: colors.accentLight, text: colors.accentDark },
  parent_match: { label: 'Parent match', icon: 'hand-heart-outline', bg: colors.primaryLight, text: colors.primary },
  refund: { label: 'Refund', icon: 'undo-variant', bg: colors.surface, text: colors.muted },
};

export function HistoryScreen() {
  const { transactions, isLoading } = useKidFin();
  const [filter, setFilter] = useState<Filter>('all');

  const decorated = useMemo(
    () =>
      transactions.map((transaction) => ({
        ...transaction,
        kind: getTransactionKind(transaction),
      })),
    [transactions],
  );

  const filtered = useMemo(
    () => (filter === 'all' ? decorated : decorated.filter((item) => item.kind === filter)),
    [decorated, filter],
  );

  const totals = useMemo(() => {
    const raw = decorated.reduce(
      (acc, item) => {
        const amount = Math.abs(item.amount);
        if (item.kind === 'earned') acc.earned += amount;
        else if (item.kind === 'saved') acc.saved += amount;
        else if (item.kind === 'spent') acc.spent += amount;
        else if (item.kind === 'interest') acc.interest += amount;
        else if (item.kind === 'parent_match') acc.parentMatch += amount;
        return acc;
      },
      { earned: 0, saved: 0, spent: 0, interest: 0, parentMatch: 0 },
    );
    return {
      earned: Math.round(raw.earned * 100) / 100,
      saved: Math.round(raw.saved * 100) / 100,
      spent: Math.round(raw.spent * 100) / 100,
      interest: Math.round(raw.interest * 100) / 100,
      parentMatch: Math.round(raw.parentMatch * 100) / 100,
    };
  }, [decorated]);

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingView message="Loading your history..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        title="History"
        subtitle="See how your coins were earned, saved, and spent"
        icon="history"
        tint={colors.accentLight}
        iconColor={colors.accentDark}
      />

      <View>
        <View style={styles.summaryGrid}>
          <StatCard label="Earned" value={formatCoins(totals.earned)} tint={colors.successLight} icon="star-circle-outline" iconColor={colors.successDark} valueColor={colors.successDark} />
          <StatCard label="Saved" value={formatCoins(totals.saved)} tint={colors.primaryLight} icon="piggy-bank-outline" iconColor={colors.primaryDark} valueColor={colors.primaryDark} />
          <StatCard label="Spent" value={formatCoins(totals.spent)} tint={colors.warningLight} icon="shopping-outline" iconColor={colors.warningDark} valueColor={colors.warningDark} />
          <StatCard label="Interest" value={formatCoins(totals.interest)} tint={colors.accentLight} icon="sprout" iconColor={colors.accentDark} valueColor={colors.accentDark} />
          <StatCard label="Parent match" value={formatCoins(totals.parentMatch)} tint={colors.surface} icon="hand-heart-outline" iconColor={colors.primary} valueColor={colors.primary} />
        </View>
      </View>

      <View>
        <SectionTitle title="Transaction type" />
        <View style={styles.filters}>
          {FILTERS.map((item) => {
            const selected = item.key === filter;
            return (
              <Pressable
                key={item.key}
                onPress={() => setFilter(item.key)}
                style={[styles.filterChip, selected && styles.filterChipSelected]}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                hitSlop={4}
              >
                <MaterialCommunityIcons
                  name={item.icon}
                  size={16}
                  color={selected ? colors.white : colors.primaryDark}
                />
                <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View>
        <SectionTitle
          title={
            filter === 'all' ? 'All transactions' : `${kindMeta[filter].label} transactions`
          }
        />
        {filtered.length > 0 ? (
          <View style={styles.list}>
            {filtered.map((transaction) => {
              const tone = kindMeta[transaction.kind];
              const isPositive = transaction.amount >= 0;
              return (
                <View key={transaction.id} style={styles.row}>
                  <View style={styles.rowHeader}>
                    <View style={[styles.iconBadge, { backgroundColor: tone.bg }]}>
                      <MaterialCommunityIcons name={tone.icon} size={20} color={tone.text} />
                    </View>
                    <View style={styles.titleWrap}>
                      <Text style={styles.title} numberOfLines={2}>
                        {transaction.title}
                      </Text>
                      <Text style={styles.description}>
                        Amount: {formatCoins(Math.abs(transaction.amount))}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.amount,
                        { color: isPositive ? colors.successDark : colors.warningDark },
                      ]}
                    >
                      {formatSignedCoins(transaction.amount)}
                    </Text>
                  </View>
                  <View style={styles.rowBottom}>
                    <View style={[styles.badge, { backgroundColor: tone.bg }]}>
                      <Text style={[styles.badgeText, { color: tone.text }]}>{tone.label}</Text>
                    </View>
                    <Text style={styles.date}>{formatDateTime(transaction.date)}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <EmptyState
            icon={filter === 'all' ? 'history' : kindMeta[filter].icon}
            title={filter === 'all' ? 'No transactions yet' : `No ${kindMeta[filter].label.toLowerCase()} transactions`}
            description="Try another filter or earn your first coins by completing a chore."
            actionLabel={filter === 'all' ? undefined : 'Show all'}
            onAction={filter === 'all' ? undefined : () => setFilter('all')}
            compact
          />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 40,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.text, fontSize: fontSizes.sm, fontWeight: '700' },
  filterTextSelected: { color: colors.white },
  list: { gap: spacing.md },
  row: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: { flex: 1, minWidth: 100, gap: spacing.xs },
  title: { color: colors.text, fontSize: fontSizes.md, fontWeight: '800' },
  description: { color: colors.muted, fontSize: fontSizes.sm },
  amount: { fontSize: fontSizes.md, fontWeight: '800' },
  rowBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  badge: { borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  badgeText: { fontSize: fontSizes.xs, fontWeight: '800' },
  date: { color: colors.muted, fontSize: fontSizes.sm },
});
