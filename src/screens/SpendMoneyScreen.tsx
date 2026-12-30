import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, ActivityRow, ScreenHeader, SectionTitle } from '../components';
import { useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  spacing,
  validateSpendAmount,
  validateSpendDescription,
} from '../utilities';

const QUICK_AMOUNTS = [2, 5, 10, 20];

export function SpendMoneyScreen() {
  const { balance, spendCoins, transactions } = useKidFin();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{ amount?: string; description?: string }>({});
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const handleSpend = () => {
    const amountResult = validateSpendAmount(amount, balance);
    const descriptionError = validateSpendDescription(description);
    const nextErrors = { amount: amountResult.error, description: descriptionError };

    if (nextErrors.amount || nextErrors.description || amountResult.amount === undefined) {
      setErrors(nextErrors);
      setMessage({ text: 'Please fix the highlighted fields before spending.', error: true });
      return;
    }

    const ok = spendCoins(amountResult.amount, description.trim());
    if (!ok) {
      setErrors({ amount: `You only have ${formatCoins(balance)} available. Overspending is not allowed.` });
      setMessage({ text: 'Purchase was not completed because it would overdraw your coins.', error: true });
      return;
    }

    setErrors({});
    setMessage({
      text: `Spent ${formatCoins(amountResult.amount)} on ${description.trim()}. Your new balance is ${formatCoins(Math.max(0, Math.round((balance - amountResult.amount) * 100) / 100))}.`,
      error: false,
    });
    setAmount('');
    setDescription('');
  };

  const recentSpending = transactions.filter((t) => t.amount < 0).slice(0, 4);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Spend Money" subtitle="Use your coins for a treat or purchase" />

        <View style={styles.balanceStrip}>
          <Text style={styles.balanceLabel}>Available coins</Text>
          <Text style={styles.balanceAmount}>{formatCoins(balance)}</Text>
        </View>

        <SectionTitle title="Make a purchase" />
        <View style={styles.form}>
          <Text style={styles.label}>Amount (coins)</Text>
          <TextInput
            style={[styles.input, errors.amount && styles.inputError]}
            placeholder="e.g. 5"
            placeholderTextColor={colors.muted}
            value={amount}
            onChangeText={(value) => {
              setAmount(value);
              if (errors.amount) setErrors((current) => ({ ...current, amount: undefined }));
              setMessage(null);
            }}
            keyboardType="decimal-pad"
            accessibilityLabel="Amount to spend"
          />
          {errors.amount ? <Text style={styles.fieldError}>{errors.amount}</Text> : null}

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

          <Text style={styles.label}>What did you spend it on?</Text>
          <TextInput
            style={[styles.input, errors.description && styles.inputError]}
            placeholder="e.g. Stickers, ice cream, book"
            placeholderTextColor={colors.muted}
            value={description}
            onChangeText={(value) => {
              setDescription(value);
              if (errors.description) setErrors((current) => ({ ...current, description: undefined }));
              setMessage(null);
            }}
            accessibilityLabel="Spending description"
          />
          {errors.description ? <Text style={styles.fieldError}>{errors.description}</Text> : null}

          {message ? (
            <Text
              style={[styles.message, message.error && styles.error]}
              accessibilityRole="alert"
            >
              {message.text}
            </Text>
          ) : (
            <Text style={styles.hint}>
              Spending is limited to your available coins. Your balance cannot go below zero.
            </Text>
          )}

          <ActionButton label="Spend Coins" variant="warning" onPress={handleSpend} />
        </View>

        <SectionTitle title="Recent spending" />
        <View style={styles.activityList}>
          {recentSpending.length > 0 ? (
            recentSpending.map((transaction) => (
              <ActivityRow key={transaction.id} transaction={transaction} />
            ))
          ) : (
            <Text style={styles.empty}>No spending yet. Your coins are safe!</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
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
    gap: spacing.xl,
  },
  balanceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.warningLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  balanceLabel: {
    color: colors.warningDark,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  balanceAmount: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '800',
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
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
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    color: colors.text,
    fontSize: fontSizes.md,
    backgroundColor: colors.background,
  },
  inputError: {
    borderColor: colors.negative,
    backgroundColor: colors.negativeLight,
  },
  fieldError: {
    color: colors.negative,
    fontSize: fontSizes.sm,
    fontWeight: '700',
    marginTop: -spacing.xs,
  },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.md,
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
  message: {
    color: colors.successDark,
    fontSize: fontSizes.sm,
    fontWeight: '700',
    lineHeight: 18,
  },
  error: {
    color: colors.negative,
  },
  hint: {
    color: colors.muted,
    fontSize: fontSizes.sm,
  },
  activityList: {
    gap: spacing.md,
  },
  empty: {
    color: colors.muted,
    fontSize: fontSizes.md,
  },
});
