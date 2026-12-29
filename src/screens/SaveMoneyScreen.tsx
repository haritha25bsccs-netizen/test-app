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
  spacing,
} from '../utilities';

const QUICK_AMOUNTS = [5, 10, 20];

export function SaveMoneyScreen() {
  const { balance, goals, addToGoal } = useKidFin();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(goals[0]?.id ?? null);
  const [amount, setAmount] = useState('5');
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const selectedGoal = goals.find((goal) => goal.id === selectedGoalId) ?? null;
  const parsedAmount = Number(amount);

  const handleSave = () => {
    if (!selectedGoal) {
      setMessage({ text: 'Choose a savings goal first.', error: true });
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setMessage({ text: 'Enter a coin amount greater than 0.', error: true });
      return;
    }
    if (parsedAmount > balance) {
      setMessage({ text: 'You do not have enough available coins for that.', error: true });
      return;
    }
    if (parsedAmount > selectedGoal.target - selectedGoal.saved) {
      setMessage({
        text: `Only ${formatCoins(selectedGoal.target - selectedGoal.saved)} left to reach this goal.`,
        error: true,
      });
      return;
    }

    addToGoal(selectedGoal.id, parsedAmount);
    setMessage({
      text: `Nice! You saved ${formatCoins(parsedAmount)} toward ${selectedGoal.title}.`,
      error: false,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Save Money" subtitle="Move coins into a savings goal" />

        <View style={styles.balanceStrip}>
          <Text style={styles.balanceLabel}>Available coins</Text>
          <Text style={styles.balanceAmount}>{formatCoins(balance)}</Text>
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

        <SectionTitle title="How much?" />
        <View style={styles.form}>
          <View style={styles.quickRow}>
            {QUICK_AMOUNTS.map((value) => (
              <Pressable
                key={value}
                onPress={() => {
                  setAmount(String(value));
                  setMessage(null);
                }}
                style={[
                  styles.chip,
                  parsedAmount === value && styles.chipSelected,
                ]}
              >
                <Text style={styles.chipText}>{formatCoins(value)}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={styles.input}
            placeholder="Custom amount"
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
          ) : null}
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
    justifyContent: 'space-between',
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  balanceLabel: {
    color: colors.primaryDark,
    fontSize: fontSizes.md,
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
  chipText: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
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
  message: {
    color: colors.successDark,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  error: {
    color: colors.negative,
  },
});
