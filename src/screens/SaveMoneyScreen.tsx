import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  EmptyState,
  FeedbackBanner,
  FormField,
  LoadingView,
  ProgressTrack,
  ScreenContainer,
  ScreenHeader,
  SectionTitle,
} from '../components';
import { useKidFin } from '../context';
import type { MainStackParamList } from '../navigation/types';
import {
  colors,
  fontSizes,
  formatCoins,
  getGoalProgress,
  getTotalSaved,
  spacing,
  validateSavingsAmount,
} from '../utilities';

const QUICK_AMOUNTS = [5, 10, 20];
const goalTints = [
  { background: colors.primaryLight, border: colors.primary, badge: colors.accentLight },
  { background: colors.successLight, border: colors.success, badge: colors.warningLight },
  { background: colors.accentLight, border: colors.accent, badge: colors.primaryLight },
  { background: colors.warningLight, border: colors.warning, badge: colors.successLight },
] as const;

export function SaveMoneyScreen() {
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const { balance, goals, addToGoal, isLoading } = useKidFin();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(goals[0]?.id ?? null);
  const [amount, setAmount] = useState('5');
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const selectedGoal = goals.find((goal) => goal.id === selectedGoalId) ?? goals[0] ?? null;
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

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingView message="Loading your savings..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer hasInputs>
      <ScreenHeader
        title="Save Money"
        subtitle="Move coins from available into savings"
        icon="piggy-bank-outline"
        tint={colors.primaryLight}
      />

      <View style={styles.balanceStrip}>
        <View style={styles.balanceItem}>
          <MaterialCommunityIcons name="wallet-outline" size={20} color={colors.primaryDark} />
          <Text style={styles.balanceLabel}>Available coins</Text>
          <Text style={styles.balanceAmount}>{formatCoins(balance)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.balanceItem}>
          <MaterialCommunityIcons name="piggy-bank-outline" size={20} color={colors.successDark} />
          <Text style={styles.balanceLabel}>Total savings</Text>
          <Text style={styles.balanceAmount}>{formatCoins(totalSaved)}</Text>
        </View>
      </View>

      <View>
        <SectionTitle title="Choose a goal" />
        {goals.length === 0 ? (
          <EmptyState
            icon="target"
            title="No savings goals yet"
            description="Create a goal first so you know what you are saving for."
            actionLabel="Create a goal"
            onAction={() => navigation.navigate('Main', { screen: 'Goals' })}
          />
        ) : (
          <View style={styles.goalList}>
            {goals.map((goal, index) => {
              const selected = goal.id === selectedGoal?.id;
              const tint = goalTints[index % goalTints.length];
              return (
                <Pressable
                  key={goal.id}
                  onPress={() => {
                    setSelectedGoalId(goal.id);
                    setMessage(null);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.goalCard,
                    { backgroundColor: selected ? tint.background : colors.surface, borderColor: selected ? tint.border : colors.border },
                    selected && styles.selectedGoalCard,
                  ]}
                >
                  <View style={styles.goalHeader}>
                    <View style={[styles.emojiBadge, { backgroundColor: tint.badge }]}>
                      <Text style={styles.emoji}>{goal.emoji}</Text>
                    </View>
                    <View style={styles.goalInfo}>
                      <Text style={styles.goalTitle}>{goal.title}</Text>
                      <Text style={styles.goalSubtitle}>
                        {formatCoins(goal.saved)} of {formatCoins(goal.target)}
                      </Text>
                    </View>
                    <MaterialCommunityIcons
                      name={selected ? 'check-circle' : 'circle-outline'}
                      size={24}
                      color={selected ? colors.primary : colors.muted}
                    />
                  </View>
                  <ProgressTrack progress={getGoalProgress(goal)} />
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <View>
        <SectionTitle title="Enter coins to save" />
        <View style={styles.form}>
          <Text style={styles.inputLabel}>Quick pick</Text>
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
            label="Amount (coins)"
            value={amount}
            onChangeText={(value) => {
              setAmount(value);
              setMessage(null);
            }}
            placeholder="e.g. 10"
            icon="hand-coin-outline"
            keyboardType="decimal-pad"
            accessibilityLabel="Amount to save"
          />

          {message ? (
            <FeedbackBanner message={message.text} tone={message.error ? 'error' : 'success'} />
          ) : (
            <Text style={styles.hint}>💡 You can save up to {formatCoins(balance)} right now.</Text>
          )}
          <ActionButton
            label="Save Coins"
            icon="piggy-bank-outline"
            variant="primary"
            onPress={handleSave}
            disabled={goals.length === 0}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  balanceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: 18,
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
    fontSize: fontSizes.xxl,
    fontWeight: '800',
  },
  goalList: {
    gap: spacing.md,
  },
  goalCard: {
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
  },
  selectedGoalCard: {
    borderWidth: 2,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  emojiBadge: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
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
  form: {
    backgroundColor: colors.surface,
    borderRadius: 18,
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
    minHeight: 44,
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
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  inputLabel: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  hint: {
    color: colors.muted,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
});
