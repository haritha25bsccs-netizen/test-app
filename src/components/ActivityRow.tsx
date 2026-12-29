import { StyleSheet, Text, View } from 'react-native';

import type { Transaction } from '../context/types';
import { borderRadius, colors, fontSizes, formatDate, formatSignedCurrency, spacing } from '../utilities';

type ActivityRowProps = {
  transaction: Transaction;
};

export function ActivityRow({ transaction }: ActivityRowProps) {
  const isEarning = transaction.amount >= 0;

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.icon,
          { backgroundColor: isEarning ? colors.successLight : colors.warningLight },
        ]}
      >
        <Text style={[styles.iconText, { color: isEarning ? colors.successDark : colors.warningDark }]}>
          {isEarning ? '+' : '−'}
        </Text>
      </View>
      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={1}>
          {transaction.title}
        </Text>
        <Text style={styles.date}>{formatDate(transaction.date)}</Text>
      </View>
      <Text style={[styles.amount, { color: isEarning ? colors.successDark : colors.warningDark }]}>
        {formatSignedCurrency(transaction.amount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: fontSizes.xl,
    fontWeight: '800',
  },
  details: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  date: {
    color: colors.muted,
    fontSize: fontSizes.sm,
  },
  amount: {
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
});
