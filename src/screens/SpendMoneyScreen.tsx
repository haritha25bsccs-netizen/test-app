import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  ActivityRow,
  ConfirmDialog,
  EmptyState,
  FeedbackBanner,
  FormField,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  SectionTitle,
} from '../components';
import { useKidFin } from '../context';
import {
  colors,
  fontSizes,
  formatCoins,
  getTransactionKind,
  spacing,
  validateSpendAmount,
  validateSpendDescription,
} from '../utilities';

const QUICK_AMOUNTS = [2, 5, 10, 20];

export function SpendMoneyScreen() {
  const { balance, spendCoins, transactions, isLoading } = useKidFin();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{ amount?: string; description?: string }>({});
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [pendingPurchase, setPendingPurchase] = useState<{ amount: number; description: string } | null>(null);

  const handleReview = () => {
    const amountResult = validateSpendAmount(amount, balance);
    const descriptionError = validateSpendDescription(description);
    const nextErrors = { amount: amountResult.error, description: descriptionError };

    if (nextErrors.amount || nextErrors.description || amountResult.amount === undefined) {
      setErrors(nextErrors);
      setMessage({ text: 'Please fix the highlighted fields before spending.', error: true });
      return;
    }

    setErrors({});
    setMessage(null);
    setPendingPurchase({ amount: amountResult.amount, description: description.trim() });
  };

  const handleConfirmSpend = () => {
    if (!pendingPurchase) return;
    const { amount: spendAmount, description: title } = pendingPurchase;
    setPendingPurchase(null);

    const ok = spendCoins(spendAmount, title);
    if (!ok) {
      setErrors({
        amount: `You only have ${formatCoins(balance)} available. Overspending is not allowed.`,
      });
      setMessage({
        text: 'Purchase was not completed because it would overdraw your coins.',
        error: true,
      });
      return;
    }

    setErrors({});
    setMessage({
      text: `Spent ${formatCoins(spendAmount)} on ${title}. Your new balance is ${formatCoins(Math.max(0, Math.round((balance - spendAmount) * 100) / 100))}.`,
      error: false,
    });
    setAmount('');
    setDescription('');
  };

  const recentSpending = transactions.filter((t) => getTransactionKind(t) === 'spent').slice(0, 4);

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingView message="Loading your wallet..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer hasInputs>
      <ScreenHeader
        title="Spend Money"
        subtitle="Use your coins for a treat or purchase"
        icon="shopping-outline"
        tint={colors.warningLight}
        iconColor={colors.warningDark}
      />

      <View style={styles.balanceStrip}>
        <View style={styles.balanceLeft}>
          <MaterialCommunityIcons name="wallet-outline" size={24} color={colors.warningDark} />
          <Text style={styles.balanceLabel}>Available coins</Text>
        </View>
        <Text style={styles.balanceAmount}>{formatCoins(balance)}</Text>
      </View>

      <View>
        <SectionTitle title="Make a purchase" />
        <View style={styles.form}>
          <FormField
            label="Amount (coins)"
            value={amount}
            onChangeText={(value) => {
              setAmount(value);
              if (errors.amount) setErrors((current) => ({ ...current, amount: undefined }));
              setMessage(null);
            }}
            placeholder="e.g. 5"
            icon="hand-coin-outline"
            keyboardType="decimal-pad"
            accessibilityLabel="Amount to spend"
            error={errors.amount}
          />

          <Text style={styles.label}>Quick pick</Text>
          <View style={styles.quickRow}>
            {QUICK_AMOUNTS.map((value) => {
              const affordable = value <= balance;
              return (
                <Pressable
                  key={value}
                  onPress={() => {
                    setAmount(String(value));
                    setMessage(null);
                    if (errors.amount) setErrors((current) => ({ ...current, amount: undefined }));
                  }}
                  disabled={!affordable}
                  accessibilityRole="button"
                  accessibilityState={{ selected: amount === String(value), disabled: !affordable }}
                  style={[
                    styles.chip,
                    amount === String(value) && styles.chipSelected,
                    !affordable && styles.chipDisabled,
                  ]}
                >
                  <Text style={styles.chipText}>{formatCoins(value)}</Text>
                </Pressable>
              );
            })}
          </View>

          <FormField
            label="What did you spend it on?"
            value={description}
            onChangeText={(value) => {
              setDescription(value);
              if (errors.description) setErrors((current) => ({ ...current, description: undefined }));
              setMessage(null);
            }}
            placeholder="e.g. Stickers, ice cream, book"
            icon="shopping-outline"
            accessibilityLabel="Spending description"
            error={errors.description}
          />

          {message ? (
            <FeedbackBanner message={message.text} tone={message.error ? 'error' : 'success'} />
          ) : (
            <Text style={styles.hint}>
              💡 Spending is limited to your available coins. Your balance cannot go below zero.
            </Text>
          )}

          <ActionButton
            label="Spend Coins"
            icon="shopping-outline"
            variant="warning"
            onPress={handleReview}
          />
        </View>
      </View>

      <View>
        <SectionTitle title="Recent spending" />
        {recentSpending.length > 0 ? (
          <View style={styles.activityList}>
            {recentSpending.map((transaction) => (
              <ActivityRow key={transaction.id} transaction={transaction} />
            ))}
          </View>
        ) : (
          <EmptyState
            icon="shopping-outline"
            title="No spending yet"
            description="Your coins are safe! Spending will appear here once you buy something."
            tint={colors.warningLight}
            compact
          />
        )}
      </View>

      <ConfirmDialog
        visible={Boolean(pendingPurchase)}
        title="Confirm your purchase"
        message={
          pendingPurchase
            ? `Spend ${formatCoins(pendingPurchase.amount)} on "${pendingPurchase.description}"? This will be taken from your available coins.`
            : ''
        }
        confirmLabel="Yes, spend coins"
        icon="shopping-outline"
        onConfirm={handleConfirmSpend}
        onCancel={() => setPendingPurchase(null)}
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
    backgroundColor: colors.warningLight,
    borderRadius: 18,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  balanceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  balanceLabel: {
    color: colors.warningDark,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  balanceAmount: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '800',
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    backgroundColor: colors.accentLight,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  chipSelected: {
    backgroundColor: colors.accent,
  },
  chipDisabled: {
    opacity: 0.45,
  },
  chipText: {
    color: colors.text,
    fontSize: fontSizes.xs,
    fontWeight: '800',
  },
  hint: {
    color: colors.muted,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  activityList: {
    gap: spacing.md,
  },
});
