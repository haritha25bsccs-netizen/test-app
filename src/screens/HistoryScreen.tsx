import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader, SectionTitle } from '../components';
import { useKidFin } from '../context';
import type { Transaction } from '../context/types';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  formatDateTime,
  formatSignedCoins,
  spacing,
} from '../utilities';

type TransactionKind = 'earned' | 'saved' | 'spent' | 'interest' | 'parent_match';

type Filter = 'all' | TransactionKind;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'earned', label: 'Earned' },
  { key: 'saved', label: 'Saved' },
  { key: 'spent', label: 'Spent' },
  { key: 'interest', label: 'Interest' },
  { key: 'parent_match', label: 'Parent match' },
];

function getTransactionKind(transaction: Transaction): TransactionKind {
  const title = transaction.title.toLowerCase();
  if (title.includes('interest')) return 'interest';
  if (title.includes('parent match')) return 'parent_match';
  if (title.startsWith('saved for ')) return 'saved';
  if (transaction.amount >= 0) return 'earned';
  return 'spent';
}

function kindLabel(kind: TransactionKind): string {
  switch (kind) {
    case 'earned':
      return 'Earned';
    case 'saved':
      return 'Saved';
    case 'spent':
      return 'Spent';
    case 'interest':
      return 'Interest';
    case 'parent_match':
      return 'Parent match';
  }
}

function kindColor(kind: TransactionKind): { bg: string; text: string } {
  switch (kind) {
    case 'earned':
      return { bg: colors.successLight, text: colors.successDark };
    case 'saved':
      return { bg: colors.primaryLight, text: colors.primaryDark };
    case 'spent':
      return { bg: colors.warningLight, text: colors.warningDark };
    case 'interest':
      return { bg: colors.accentLight, text: colors.accentDark };
    case 'parent_match':
      return { bg: colors.primaryLight, text: colors.primary };
  }
}

export function HistoryScreen() {
  const { transactions } = useKidFin();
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
    return decorated.reduce(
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
  }, [decorated]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="History" subtitle="See how your coins were earned, saved, and spent" />

        <View style={styles.summaryGrid}>
          <SummaryCard label="Earned" value={formatCoins(totals.earned)} tint={colors.successLight} valueColor={colors.successDark} />
          <SummaryCard label="Saved" value={formatCoins(totals.saved)} tint={colors.primaryLight} valueColor={colors.primaryDark} />
          <SummaryCard label="Spent" value={formatCoins(totals.spent)} tint={colors.warningLight} valueColor={colors.warningDark} />
          <SummaryCard label="Interest" value={formatCoins(totals.interest)} tint={colors.accentLight} valueColor={colors.accentDark} />
          <SummaryCard label="Parent match" value={formatCoins(totals.parentMatch)} tint={colors.surface} valueColor={colors.primary} />
        </View>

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
              >
                <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <SectionTitle title={filter === 'all' ? 'All transactions' : (kindLabel(filter as TransactionKind) + ' transactions')} />
        <View style={styles.list}>
          {filtered.length > 0 ? (
            filtered.map((transaction) => {
              const tone = kindColor(transaction.kind);
              const isPositive = transaction.amount >= 0;
              return (
                <View key={transaction.id} style={styles.row}>
                  <View style={styles.rowTop}>
                    <Text style={styles.title} numberOfLines={2}>{transaction.title}</Text>
                    <Text style={[styles.amount, { color: isPositive ? colors.successDark : colors.warningDark }]}>
                      {formatSignedCoins(transaction.amount)}
                    </Text>
                  </View>
                  <Text style={styles.description}>Amount: {formatCoins(Math.abs(transaction.amount))}</Text>
                  <View style={styles.rowBottom}>
                    <View style={[styles.badge, { backgroundColor: tone.bg }]}>
                      <Text style={[styles.badgeText, { color: tone.text }]}>{kindLabel(transaction.kind)}</Text>
                    </View>
                    <Text style={styles.date}>{formatDateTime(transaction.date)}</Text>
                  </View>
                </View>
              );
            })
          ) : (
            <Text style={styles.empty}>No transactions for this filter yet.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryCard({
  label,
  value,
  tint,
  valueColor,
}: {
  label: string;
  value: string;
  tint: string;
  valueColor: string;
}) {
  return (
    <View style={[styles.summaryCard, { backgroundColor: tint }]}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.xl },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  summaryCard: { width: '48%', borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.xs, borderWidth: 1, borderColor: colors.border },
  summaryLabel: { color: colors.muted, fontSize: fontSizes.sm, fontWeight: '700', textTransform: 'uppercase' },
  summaryValue: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '800' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filterChip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  filterChipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.text, fontSize: fontSizes.sm, fontWeight: '700' },
  filterTextSelected: { color: colors.white },
  list: { gap: spacing.md },
  row: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, alignItems: 'flex-start' },
  title: { flex: 1, color: colors.text, fontSize: fontSizes.md, fontWeight: '800' },
  amount: { fontSize: fontSizes.md, fontWeight: '800' },
  description: { color: colors.muted, fontSize: fontSizes.sm },
  rowBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  badge: { borderRadius: borderRadius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  badgeText: { fontSize: fontSizes.xs, fontWeight: '800' },
  date: { color: colors.muted, fontSize: fontSizes.sm },
  empty: { color: colors.muted, fontSize: fontSizes.md },
});

