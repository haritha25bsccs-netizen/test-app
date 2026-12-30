import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { borderRadius, colors, fontSizes, formatCoins, spacing } from '../utilities';

type BalanceCardProps = {
  balance: number;
  totalSaved: number;
  label?: string;
};

export function BalanceCard({ balance, totalSaved, label = 'Available to spend' }: BalanceCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconBadge}>
          <MaterialCommunityIcons name="wallet-outline" size={22} color={colors.primaryDark} />
        </View>
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={styles.amount}>{formatCoins(balance)}</Text>
      <View style={styles.footer}>
        <View style={styles.pill}>
          <MaterialCommunityIcons name="piggy-bank-outline" size={16} color={colors.white} />
          <Text style={styles.pillText}>Saved for goals: {formatCoins(totalSaved)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primary,
    borderRadius: 24,
    padding: spacing.xxl,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: colors.accent,
    fontSize: fontSizes.sm,
    fontWeight: '800',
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.whiteOverlay,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  pillText: {
    color: colors.white,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
});
