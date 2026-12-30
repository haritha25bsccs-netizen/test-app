import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, ProgressTrack, ScreenHeader, SectionTitle } from '../components';
import { useAuth, useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  getGoalProgress,
  getTotalSaved,
  spacing,
} from '../utilities';

const QUICK_AMOUNTS = [2, 5, 10];

function roundCoins(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function SavingsMatchingScreen() {
  const { user } = useAuth();
  const { balance, goals, addParentMatch, transactions } = useKidFin();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(goals[0]?.id ?? null);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<{ goalId: string; amount: number; goalTitle: string } | null>(null);

  const totalSaved = getTotalSaved(goals);
  const selectedGoal = goals.find((goal) => goal.id === selectedGoalId) ?? null;

  const validateAmount = (goalId: string, raw: string): { amount?: number; error?: string } => {
    const goal = goals.find((item) => item.id === goalId);
    if (!goal) return { error: 'Choose a savings goal first.' };
    const trimmed = raw.trim();
    if (!trimmed) return { error: 'Enter a virtual matching amount.' };
    if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return { error: 'Enter a valid amount (numbers only, up to 2 decimals).' };
    const value = roundCoins(Number(trimmed));
    if (!Number.isFinite(value) || value <= 0) return { error: 'Enter an amount greater than 0.' };
    const remaining = roundCoins(goal.target - goal.saved);
    if (value > remaining) return { error: 'Only ' + formatCoins(remaining) + ' is left to reach ' + goal.title + '.' };
    if (value > balance) return { error: 'Only ' + formatCoins(balance) + ' available. Matching cannot create extra coins.' };
    const matchKey = 'parent-match:' + goalId + ':' + value.toFixed(2);
    if (transactions.some((item) => item.id === matchKey)) {
      const g = goals.find((item) => item.id === goalId);
      return { error: 'A ' + formatCoins(value) + ' match for ' + (g?.title ?? 'this goal') + ' was already added. Choose a different amount.' };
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
    setPendingConfirm({ goalId: selectedGoal.id, amount: result.amount, goalTitle: selectedGoal.title });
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
    if (!ok) {
      setError('This matching contribution could not be added. It may be a duplicate or no longer valid.');
      setPendingConfirm(null);
      return;
    }

    setMessage(
      'Added ' + formatCoins(result.amount) + ' virtual parent match to ' + pendingConfirm.goalTitle + '. Savings and transaction history updated.'
    );
    setAmount('');
    setError(null);
    setPendingConfirm(null);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Savings Matching"
          subtitle={'Add a virtual matching contribution for ' + (user?.childName ?? 'your child')}
        />

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Available coins</Text>
          <Text style={styles.summaryValue}>{formatCoins(balance)}</Text>
          <Text style={styles.summaryNote}>
            Matching moves coins from available coins into a goal. Total saved: {formatCoins(totalSaved)}. No extra coins are created.
          </Text>
        </View>

        <SectionTitle title="Choose a goal" />
        <View style={styles.list}>
          {goals.map((goal) => {
            const progress = getGoalProgress(goal);
            const selected = goal.id === selectedGoalId;
            const remaining = Math.max(0, roundCoins(goal.target - goal.saved));
            return (
              <Pressable
                key={goal.id}
                onPress={() => {
                  setSelectedGoalId(goal.id);
                  setError(null);
                  setMessage(null);
                  setPendingConfirm(null);
                }}
                style={[styles.card, selected && styles.cardSelected]}
                accessibilityRole="button"
              >
                <View style={styles.cardHeader}>
                  <View style={styles.emojiBadge}><Text style={styles.emoji}>{goal.emoji}</Text></View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.title}>{goal.title}</Text>
                    <Text style={styles.subtitle}>Saved {formatCoins(goal.saved)} of {formatCoins(goal.target)}</Text>
                  </View>
                  <Text style={styles.radio}>{selected ? '●' : '○'}</Text>
                </View>
                <ProgressTrack progress={progress} />
                <Text style={styles.remaining}>{remaining > 0 ? (formatCoins(remaining) + ' left to reach this goal') : 'Goal reached'}</Text>
              </Pressable>
            );
          })}
        </View>

        <SectionTitle title="Virtual matching contribution" />
        <View style={styles.form}>
          <Text style={styles.label}>Amount to match (coins)</Text>
          <TextInput
            style={[styles.input, error && styles.inputError]}
            placeholder="e.g. 5"
            placeholderTextColor={colors.muted}
            value={amount}
            onChangeText={(value) => {
              setAmount(value);
              setError(null);
              setMessage(null);
              setPendingConfirm(null);
            }}
            keyboardType="decimal-pad"
            accessibilityLabel="Matching contribution amount"
          />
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
                style={[styles.chip, amount === String(value) && styles.chipSelected]}
              >
                <Text style={styles.chipText}>{formatCoins(value)}</Text>
              </Pressable>
            ))}
          </View>
          {error ? <Text style={styles.errorText} accessibilityRole="alert">{error}</Text> : null}
          {message ? <Text style={styles.successText} accessibilityRole="alert">{message}</Text> : null}

          <ActionButton
            label="Review Match"
            variant="primary"
            onPress={handleReview}
            disabled={!selectedGoal}
          />

          {pendingConfirm ? (
            <View style={styles.confirmBox}>
              <Text style={styles.confirmTitle}>Confirm matching contribution</Text>
              <Text style={styles.confirmText}>
                Add a virtual parent match of {formatCoins(pendingConfirm.amount)} to {pendingConfirm.goalTitle}?
                This will move coins from available coins into savings.
              </Text>
              <View style={styles.confirmRow}>
                <View style={styles.confirmBtn}>
                  <ActionButton label="Cancel" variant="secondary" onPress={() => setPendingConfirm(null)} />
                </View>
                <View style={styles.confirmBtn}>
                  <ActionButton label="Confirm Match" variant="warning" onPress={handleConfirm} />
                </View>
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.xl },
  summaryCard: { backgroundColor: colors.primaryLight, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.xs, borderWidth: 1, borderColor: colors.primary },
  summaryLabel: { color: colors.primaryDark, fontSize: fontSizes.sm, fontWeight: '800', textTransform: 'uppercase' },
  summaryValue: { color: colors.text, fontSize: fontSizes.xxl, fontWeight: '800' },
  summaryNote: { color: colors.muted, fontSize: fontSizes.sm, lineHeight: 18 },
  list: { gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderColor: colors.border },
  cardSelected: { borderColor: colors.primary, borderWidth: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  emojiBadge: { width: 48, height: 48, borderRadius: borderRadius.md, backgroundColor: colors.warningLight, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: fontSizes.xxl },
  cardInfo: { flex: 1, gap: spacing.xs },
  title: { color: colors.text, fontSize: fontSizes.lg, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: fontSizes.md },
  radio: { color: colors.primary, fontSize: fontSizes.xxl },
  remaining: { color: colors.primaryDark, fontSize: fontSizes.sm, fontWeight: '700' },
  form: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderColor: colors.border },
  label: { color: colors.text, fontSize: fontSizes.md, fontWeight: '700' },
  input: { minHeight: 44, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, color: colors.text, fontSize: fontSizes.md, backgroundColor: colors.background },
  inputError: { borderColor: colors.negative, backgroundColor: colors.negativeLight },
  quickRow: { flexDirection: 'row', gap: spacing.sm },
  chip: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, backgroundColor: colors.accentLight, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.accent },
  chipSelected: { backgroundColor: colors.accent },
  chipText: { color: colors.text, fontSize: fontSizes.sm, fontWeight: '800' },
  errorText: { color: colors.negative, fontSize: fontSizes.sm, fontWeight: '700' },
  successText: { color: colors.successDark, fontSize: fontSizes.sm, fontWeight: '700', lineHeight: 18 },
  confirmBox: { backgroundColor: colors.warningLight, borderRadius: borderRadius.md, padding: spacing.md, gap: spacing.md, borderWidth: 1, borderColor: colors.warning },
  confirmTitle: { color: colors.text, fontSize: fontSizes.lg, fontWeight: '800' },
  confirmText: { color: colors.text, fontSize: fontSizes.md, lineHeight: 20 },
  confirmRow: { flexDirection: 'row', gap: spacing.sm },
  confirmBtn: { flex: 1 },
});
