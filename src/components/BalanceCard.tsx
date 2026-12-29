import { StyleSheet, Text, View } from 'react-native';

import { borderRadius, colors, fontSizes, formatCurrency, spacing } from '../utilities';

type BalanceCardProps = {
  balance: number;
  totalSaved: number;
  label?: string;
};

export function BalanceCard({ balance, totalSaved, label = 'Available to spend' }: BalanceCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.amount}>{formatCurrency(balance)}</Text>
      <View style={styles.footer}>
        <View style={styles.pill}>
          <Text style={styles.pillText}>Saved for goals: {formatCurrency(totalSaved)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    padding: spacing.xxl,
    gap: spacing.sm,
  },
  label: {
    color: colors.accent,
    fontSize: fontSizes.sm,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  amount: {
    color: colors.onPrimary,
    fontSize: fontSizes.hero,
    fontWeight: '800',
  },
  footer: {
    marginTop: spacing.sm,
  },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.whiteOverlay,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  pillText: {
    color: colors.white,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
});
