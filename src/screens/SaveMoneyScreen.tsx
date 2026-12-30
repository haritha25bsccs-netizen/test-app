import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, ProgressTrack, ScreenHeader, SectionTitle } from '../components';
import { useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  getGoalProgress,
  getTotalSaved,
  spacing,
  validateSavingsAmount,
} from '../utilities';

const QUICK_AMOUNTS = [5, 10, 20];

export function SaveMoneyScreen() {
  const { balance, goals, addToGoal } = useKidFin();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(goals[0]?.id ?? null);
  const [amount, setAmount] = useState('5');
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const selectedGoal = goals.find((goal) => goal.id === selectedGoalId) ?? null;
  const totalSaved = getTotalSaved(goals);

  const handleSave = () => {
    if (!selectedGoal) {
      setMessage({ text: 'Choose a savings goal first.', error: true });
      return;
    }

    const { amount: coinsToSave, error } = validateSavingsAmount(
      amount,
      balance,
      Math.max(0, selectedGoal.target - selectedGoal.saved),
    );
    if (error || coinsToSave === undefined) {
      setMessage({ text: error ?? 'Enter a valid coin amount.', error: true });
      return;
    }

    addToGoal(selectedGoal.id, coinsToSave);
    setMessage({
      text: `Nice! You moved ${formatCoins(coinsToSave)} from available coins into ${selectedGoal.title} savings.`,
      error: false,
    });
    setAmount('');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Save Money" subtitle="Move coins from available into savings" />

        <View style={styles.balanceStrip}>
          <View style={styles.balanceItem}>
            <Text style={styles.balanceLabel}>Available coins</Text>
            <Text style={styles.balanceAmount}>{formatCoins(balance)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.balanceItem}>
            <Text style={styles.balanceLabel}>Total savings</Text>
            <Text style={styles.balanceAmount}>{formatCoins(totalSaved)}</Text>
          </View>
        </View>

        <SectionTitle title="Choose a goal" />
        <View style={styles.goalList}>
          {goals.map((goal) => {
            const selected = goal.id === selectedGoalId;
            return (
              <Pressable
                key={goal.id}
                onPress={() => {
                  setSelectedGoalId(goal.id);
                  setMessage(null);
                }}
                accessibilityRole="button"
                style={[styles.goalCard, selected && styles.selectedGoalCard]}
              >
                <View style={styles.goalHeader}>
                  <Text style={styles.emoji}>{goal.emoji}</Text>
                  <View style={styles.goalInfo}>
                    <Text style={styles.goalTitle}>{goal.title}</Text>
                    <Text style={styles.goalSubtitle}>
                      {formatCoins(goal.saved)} of {formatCoins(goal.target)}
                    </Text>
                  </View>
                  <Text style={styles.radio}>{selected ? '●' : '○'}</Text>
                </View>
                <ProgressTrack progress={getGoalProgress(goal)} />
              </Pressable>
            );
          })}
        </View>

        <SectionTitle title="Enter coins to save" />
        <View style={styles.form}>
          <View style={styles.quickRow}>
            {QUICK_AMOUNTS.map((value) => {
              const affordable = value <= balance;
              return (
                <Pressable
                  key={value}
                  onPress={() => {
                    setAmount(String(value));
                    setMessage(null);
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
          <Text style={styles.inputLabel}>Amount (coins)</Text>
          <TextInput
            style={[styles.input, message?.error && styles.inputError]}
            placeholder="e.g. 10"
            placeholderTextColor={colors.muted}
            value={amount}
            onChangeText={(value) => {
              setAmount(value);
              setMessage(null);
            }}
            keyboardType="decimal-pad"
            accessibilityLabel="Amount to save"
          />
          {message ? (
            <Text
              style={[styles.message, message.error && styles.error]}
              accessibilityRole="alert"
            >
              {message.text}
            </Text>
          ) : (
            <Text style={styles.hint}>
              You can save up to {formatCoins(balance)} right now.
            </Text>
          )}
          <ActionButton label="Save Coins" variant="primary" onPress={handleSave} />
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
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    gap: spacing.md,
  },
  balanceItem: {
    flex: 1,
    gap: spacing.xs,
  },
  divider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: colors.border,
  },
  balanceLabel: {
    color: colors.primaryDark,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
  balanceAmount: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '800',
  },
  goalList: {
    gap: spacing.md,
  },
  goalCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedGoalCard: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  emoji: {
    fontSize: fontSizes.xxl,
  },
  goalInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  goalTitle: {
    color: colors.text,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },
  goalSubtitle: {
    color: colors.muted,
    fontSize: fontSizes.sm,
  },
  radio: {
    color: colors.primary,
    fontSize: fontSizes.xxl,
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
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
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  inputLabel: {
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
});
