import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Transaction } from '../context/types';
import {
  borderRadius,
  colors,
  fontSizes,
  formatDate,
  formatSignedCoins,
  getTransactionKind,
  spacing,
  type TransactionKind,
} from '../utilities';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const kindStyles: Record<TransactionKind, { icon: IconName; bg: string; fg: string }> = {
  earned: { icon: 'star-circle-outline', bg: colors.successLight, fg: colors.successDark },
  saved: { icon: 'piggy-bank-outline', bg: colors.primaryLight, fg: colors.primaryDark },
  spent: { icon: 'shopping-outline', bg: colors.warningLight, fg: colors.warningDark },
  interest: { icon: 'sprout', bg: colors.accentLight, fg: colors.accentDark },
  parent_match: { icon: 'hand-heart-outline', bg: colors.primaryLight, fg: colors.primary },
  refund: { icon: 'undo-variant', bg: colors.warningLight, fg: colors.warningDark },
};

type ActivityRowProps = {
  transaction: Transaction;
};

export function ActivityRow({ transaction }: ActivityRowProps) {
  const kind = getTransactionKind(transaction);
  const tone = kindStyles[kind];
  const isEarning = transaction.amount >= 0;

  return (
    <View style={styles.row}>
      <View style={[styles.icon, { backgroundColor: tone.bg }]}>
        <MaterialCommunityIcons name={tone.icon} size={20} color={tone.fg} />
      </View>
      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={2}>
          {transaction.title}
        </Text>
        <Text style={styles.date}>{formatDate(transaction.date)}</Text>
      </View>
      <Text style={[styles.amount, { color: isEarning ? colors.successDark : colors.warningDark }]}>
        {formatSignedCoins(transaction.amount)}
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
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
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
