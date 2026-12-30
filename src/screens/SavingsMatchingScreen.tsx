import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  ConfirmDialog,
  EmptyState,
  FeedbackBanner,
  FormField,
  LoadingView,
  ProgressTrack,
  ScreenContainer,
  ScreenHeader,
  SectionTitle,
} from '../components';
import { useAuth, useKidFin } from '../context';
import {
  colors,
  fontSizes,
  formatCoins,
  getGoalProgress,
  getTotalSaved,
  spacing,
} from '../utilities';

const QUICK_AMOUNTS = [2, 5, 10];
const goalTints = [
  { background: colors.primaryLight, border: colors.primary, badge: colors.accentLight },
  { background: colors.successLight, border: colors.success, badge: colors.warningLight },
  { background: colors.accentLight, border: colors.accent, badge: colors.primaryLight },
  { background: colors.warningLight, border: colors.warning, badge: colors.successLight },
] as const;

function roundCoins(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function SavingsMatchingScreen() {
  const { user } = useAuth();
  const { balance, goals, addParentMatch, transactions, isLoading } = useKidFin();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(goals[0]?.id ?? null);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<{
    goalId: string;
    amount: number;
    goalTitle: string;
  } | null>(null);

  const totalSaved = getTotalSaved(goals);
  const selectedGoal = goals.find((goal) => goal.id === selectedGoalId) ?? goals[0] ?? null;

  const validateAmount = (goalId: string, raw: string): { amount?: number; error?: string } => {
    const goal = goals.find((item) => item.id === goalId);
    if (!goal) return { error: 'Choose a savings goal first.' };
    const trimmed = raw.trim();
    if (!trimmed) return { error: 'Enter a virtual matching amount.' };
    if (!/^\d+(\.\d{1,2})?$/.test(trimmed))
      return { error: 'Enter a valid amount (numbers only, up to 2 decimals).' };
    const value = roundCoins(Number(trimmed));
    if (!Number.isFinite(value) || value <= 0) return { error: 'Enter an amount greater than 0.' };
    const remaining = roundCoins(goal.target - goal.saved);
    if (value > remaining)
      return { error: `Only ${formatCoins(remaining)} is left to reach ${goal.title}.` };
    if (value > balance)
      return { error: `Only ${formatCoins(balance)} available. Matching cannot create extra coins.` };
    const matchKey = `parent-match:${goalId}:${value.toFixed(2)}`;
    if (transactions.some((item) => item.id === matchKey)) {
      return {
        error: `A ${formatCoins(value)} match for ${goal.title} was already added. Choose a different amount.`,
      };
    }
    return { amount: value };
  };

  const handleReview = () => {
    if (!selectedGoal) {
      setError('Choose a savings goal first.');
      setPendingConfirm(null);
      return;
    }
    const result = validateAmount(selectedGoal.id, amount);
    if (result.error || result.amount === undefined) {
      setError(result.error ?? 'Enter a valid amount.');
      setPendingConfirm(null);
      return;
    }
    setError(null);
    setMessage(null);
    setPendingConfirm({
      goalId: selectedGoal.id,
      amount: result.amount,
      goalTitle: selectedGoal.title,
    });
  };

  const handleConfirm = () => {
    if (!pendingConfirm) return;
    const result = validateAmount(pendingConfirm.goalId, String(pendingConfirm.amount));
    if (result.error || result.amount === undefined) {
      setError(result.error ?? 'Could not add this matching contribution.');
      setPendingConfirm(null);
      return;
    }

    const ok = addParentMatch(pendingConfirm.goalId, result.amount);
    setPendingConfirm(null);
    if (!ok) {
      setError(
        'This matching contribution could not be added. It may be a duplicate or no longer valid.',
      );
      return;
    }

    setMessage(
      `Added ${formatCoins(result.amount)} virtual parent match to ${pendingConfirm.goalTitle}. Savings and transaction history updated.`,
    );
    setAmount('');
    setError(null);
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingView message="Loading savings matching..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer hasInputs>
      <ScreenHeader
        title="Savings Matching"
        subtitle={`Add a virtual matching contribution for ${user?.childName ?? 'your child'}`}
        icon="hand-heart-outline"
        tint={colors.primaryLight}
      />

      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <MaterialCommunityIcons name="wallet-outline" size={24} color={colors.primaryDark} />
          <View style={styles.summaryInfo}>
            <Text style={styles.summaryLabel}>Available coins</Text>
            <Text style={styles.summaryValue}>{formatCoins(balance)}</Text>
          </View>
        </View>
        <Text style={styles.summaryNote}>
          Matching moves coins from available coins into a goal. Total saved:{' '}
          {formatCoins(totalSaved)}. No extra coins are created.
        </Text>
      </View>

      <View>
        <SectionTitle title="Choose a goal" />
        {goals.length === 0 ? (
          <EmptyState
            icon="target"
            title="No goals to match yet"
            description="Once your child creates a savings goal, you can add a virtual match here."
          />
        ) : (
          <View style={styles.list}>
            {goals.map((goal, index) => {
              const progress = getGoalProgress(goal);
              const selected = goal.id === selectedGoal?.id;
              const remaining = Math.max(0, roundCoins(goal.target - goal.saved));
              const tint = goalTints[index % goalTints.length];
              return (
                <Pressable
                  key={goal.id}
                  onPress={() => {
                    setSelectedGoalId(goal.id);
                    setError(null);
                    setMessage(null);
                    setPendingConfirm(null);
                  }}
                  style={[
                    styles.card,
                    { backgroundColor: selected ? tint.background : colors.surface, borderColor: selected ? tint.border : colors.border },
                    selected && styles.cardSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <View style={styles.cardHeader}>
                    <View style={[styles.emojiBadge, { backgroundColor: tint.badge }]}>
                      <Text style={styles.emoji}>{goal.emoji}</Text>
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.title}>{goal.title}</Text>
                      <Text style={styles.subtitle}>
                        Saved {formatCoins(goal.saved)} of {formatCoins(goal.target)}
                      </Text>
                    </View>
                    <MaterialCommunityIcons
                      name={selected ? 'check-circle' : 'circle-outline'}
                      size={24}
                      color={selected ? colors.primary : colors.muted}
                    />
                  </View>
                  <ProgressTrack progress={progress} />
                  <Text style={styles.remaining}>
                    {remaining > 0
                      ? `${formatCoins(remaining)} left to reach this goal`
                      : 'Goal reached'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <View>
        <SectionTitle title="Virtual matching contribution" />
        <View style={styles.form}>
          <FormField
            label="Amount to match (coins)"
            value={amount}
            onChangeText={(value) => {
              setAmount(value);
              setError(null);
              setMessage(null);
              setPendingConfirm(null);
            }}
            placeholder="e.g. 5"
            icon="hand-coin-outline"
            keyboardType="decimal-pad"
            accessibilityLabel="Matching contribution amount"
          />

          <Text style={styles.label}>Quick pick</Text>
          <View style={styles.quickRow}>
            {QUICK_AMOUNTS.map((value) => (
              <Pressable
                key={value}
                onPress={() => {
                  setAmount(String(value));
                  setError(null);
                  setMessage(null);
                  setPendingConfirm(null);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: amount === String(value) }}
                style={[styles.chip, amount === String(value) && styles.chipSelected]}
              >
                <Text style={styles.chipText}>{formatCoins(value)}</Text>
              </Pressable>
            ))}
          </View>

          {error ? <FeedbackBanner message={error} tone="error" /> : null}
          {message ? <FeedbackBanner message={message} tone="success" /> : null}

          <ActionButton
            label="Review Match"
            icon="clipboard-check-outline"
            variant="primary"
            onPress={handleReview}
            disabled={!selectedGoal || goals.length === 0}
          />
        </View>
      </View>

      <ConfirmDialog
        visible={Boolean(pendingConfirm)}
        title="Confirm matching contribution"
        message={
          pendingConfirm
            ? `Add a virtual parent match of ${formatCoins(pendingConfirm.amount)} to ${pendingConfirm.goalTitle}? This will move coins from available coins into savings.`
            : ''
        }
        confirmLabel="Confirm Match"
        icon="hand-heart-outline"
        onConfirm={handleConfirm}
        onCancel={() => setPendingConfirm(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  summaryInfo: {
    gap: spacing.xs,
  },
  summaryLabel: {
    color: colors.primaryDark,
    fontSize: fontSizes.sm,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  summaryValue: { color: colors.text, fontSize: fontSizes.xxl, fontWeight: '800' },
  summaryNote: { color: colors.muted, fontSize: fontSizes.sm, lineHeight: 18 },
  list: { gap: spacing.md },
  card: {
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
  },
  cardSelected: { borderWidth: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  emojiBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: fontSizes.xxl },
  cardInfo: { flex: 1, minWidth: 120, gap: spacing.xs },
  title: { color: colors.text, fontSize: fontSizes.lg, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: fontSizes.md },
  remaining: { color: colors.primaryDark, fontSize: fontSizes.sm, fontWeight: '700' },
  form: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: { color: colors.text, fontSize: fontSizes.md, fontWeight: '700' },
  quickRow: { flexDirection: 'row', gap: spacing.sm },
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
  chipSelected: { backgroundColor: colors.accent },
  chipText: { color: colors.text, fontSize: fontSizes.sm, fontWeight: '800' },
});
