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
import { useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  formatTargetDate,
  getGoalProgress,
  spacing,
  validateGoalInput,
  type GoalInputErrors,
} from '../utilities';

const SUGGESTIONS = [
  { title: 'Bicycle', emoji: '🚲', target: '150' },
  { title: 'Toy', emoji: '🧸', target: '30' },
  { title: 'Story book', emoji: '📚', target: '20' },
  { title: 'School Bag', emoji: '🎒', target: '45' },
];
const EMOJI_OPTIONS = ['🚲', '🧸', '📚', '🎒', '🎮', '🎧', '⭐'];
const goalTints = [
  { background: colors.primaryLight, border: colors.primary, badge: colors.accentLight },
  { background: colors.successLight, border: colors.success, badge: colors.warningLight },
  { background: colors.accentLight, border: colors.accent, badge: colors.primaryLight },
  { background: colors.warningLight, border: colors.warning, badge: colors.successLight },
] as const;

export function GoalsScreen() {
  const { balance, goals, addToGoal, addGoal, updateGoal, deleteGoal, isLoading } = useKidFin();
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [targetDate, setTargetDate] = useState('');
  const [errors, setErrors] = useState<GoalInputErrors>({});
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [amounts, setAmounts] = useState<Record<string, string>>({});

  const resetForm = () => {
    setTitle('');
    setTarget('');
    setEmoji('🎯');
    setTargetDate('');
    setErrors({});
    setEditingId(null);
  };

  const handleSaveGoal = () => {
    const { errors: nextErrors, parsedTarget } = validateGoalInput({
      title,
      target,
      emoji,
      targetDate,
    });

    if (editingId) {
      const goal = goals.find((item) => item.id === editingId);
      if (goal && parsedTarget !== undefined && parsedTarget < goal.saved) {
        nextErrors.target = `Target cannot be less than already saved (${formatCoins(goal.saved)}).`;
      }
    }

    if (Object.values(nextErrors).some(Boolean) || parsedTarget === undefined) {
      setErrors(nextErrors);
      setMessage({ text: 'Please fix the highlighted fields.', error: true });
      return;
    }

    if (editingId) {
      updateGoal(editingId, { title, target: parsedTarget, emoji, targetDate });
      setMessage({ text: `Goal "${title.trim()}" updated.`, error: false });
    } else {
      addGoal(title, parsedTarget, emoji, targetDate);
      setMessage({ text: `Goal "${title.trim()}" added!`, error: false });
    }
    resetForm();
  };

  const startEdit = (goalId: string) => {
    const goal = goals.find((item) => item.id === goalId);
    if (!goal) return;
    setEditingId(goal.id);
    setTitle(goal.title);
    setTarget(String(goal.target));
    setEmoji(goal.emoji);
    setTargetDate(goal.targetDate);
    setErrors({});
    setMessage({ text: `Editing "${goal.title}".`, error: false });
    setConfirmDeleteId(null);
  };

  const handleDelete = (goalId: string) => {
    const goal = goals.find((item) => item.id === goalId);
    deleteGoal(goalId);
    if (editingId === goalId) resetForm();
    setConfirmDeleteId(null);
    setMessage({
      text: goal
        ? `"${goal.title}" deleted.${goal.saved > 0 ? ` ${formatCoins(goal.saved)} returned to available coins.` : ''}`
        : 'Goal deleted.',
      error: false,
    });
  };

  const handleAllocate = (goalId: string) => {
    const goal = goals.find((item) => item.id === goalId);
    if (!goal) return;
    const raw = (amounts[goalId] ?? '5').trim();
    const amount = Number(raw);
    if (!raw || !Number.isFinite(amount) || amount <= 0) {
      setMessage({ text: 'Enter a valid coin amount to allocate.', error: true });
      return;
    }
    if (amount > balance) {
      setMessage({
        text: `You only have ${formatCoins(balance)} available. You cannot allocate more than you have.`,
        error: true,
      });
      return;
    }
    const remaining = Math.max(0, goal.target - goal.saved);
    if (amount > remaining) {
      setMessage({ text: `Only ${formatCoins(remaining)} left to reach this goal.`, error: true });
      return;
    }

    addToGoal(goalId, amount); // moves coins from available balance to goal savings (no new coins created)
    setMessage({ text: `Allocated ${formatCoins(amount)} to ${goal.title}.`, error: false });
    setAmounts((current) => ({ ...current, [goalId]: '' }));
  };

  const deletingGoal = goals.find((goal) => goal.id === confirmDeleteId) ?? null;

  if (isLoading) {
    return (
      <ScreenContainer edges={['top']}>
        <LoadingView message="Loading your goals..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top']} hasInputs>
      <ScreenHeader
        title="My Goals"
        subtitle="Save coins for things you want"
        icon="target"
        tint={colors.accentLight}
        iconColor={colors.accentDark}
      />

      <View style={styles.balanceStrip}>
        <View style={styles.balanceLeft}>
          <MaterialCommunityIcons name="wallet-outline" size={22} color={colors.accentDark} />
          <Text style={styles.balanceStripText}>Available to save</Text>
        </View>
        <Text style={styles.balanceStripAmount}>{formatCoins(balance)}</Text>
      </View>

      {message ? (
        <FeedbackBanner message={message.text} tone={message.error ? 'error' : 'success'} />
      ) : null}

      <View>
        <SectionTitle title="Your goals" />
        {goals.length === 0 ? (
          <EmptyState
            emoji="🎯"
            title="No goals yet"
            description="Pick an idea below or create your own savings goal to start growing your coins."
            tint={colors.accentLight}
          />
        ) : (
          <View style={styles.list}>
            {goals.map((goal, index) => {
              const progress = getGoalProgress(goal);
              const complete = progress >= 100;
              const tint = goalTints[index % goalTints.length];

              return (
                <View
                  key={goal.id}
                  style={[styles.card, { backgroundColor: tint.background, borderColor: tint.border }]}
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
                      <Text style={styles.date}>Target date: {formatTargetDate(goal.targetDate)}</Text>
                    </View>
                    {complete ? (
                      <View style={styles.completeBadge}>
                        <MaterialCommunityIcons name="trophy" size={14} color={colors.accentDark} />
                        <Text style={styles.completeText}>Done!</Text>
                      </View>
                    ) : null}
                  </View>
                  <ProgressTrack progress={progress} />
                  <View style={styles.progressRow}>
                    <Text style={styles.progressLabel}>{progress}% saved</Text>
                    <Text style={styles.progressLabel}>
                      {complete ? 'Ready!' : `${formatCoins(Math.max(0, goal.target - goal.saved))} to go`}
                    </Text>
                  </View>

                  {!complete ? (
                    <View style={styles.allocateRow}>
                      <View style={styles.allocateInputWrap}>
                        <FormField
                          label="Add coins"
                          value={amounts[goal.id] ?? ''}
                          onChangeText={(value) =>
                            setAmounts((current) => ({ ...current, [goal.id]: value }))
                          }
                          placeholder="Coins"
                          icon="hand-coin-outline"
                          keyboardType="decimal-pad"
                          accessibilityLabel={`Coins to allocate to ${goal.title}`}
                        />
                      </View>
                      <View style={styles.allocateButton}>
                        <ActionButton
                          label="Allocate"
                          icon="plus"
                          variant="primary"
                          compact
                          disabled={balance <= 0}
                          onPress={() => handleAllocate(goal.id)}
                        />
                      </View>
                    </View>
                  ) : null}

                  <View style={styles.actionRow}>
                    <Pressable
                      onPress={() => startEdit(goal.id)}
                      style={styles.smallAction}
                      accessibilityRole="button"
                      hitSlop={8}
                    >
                      <MaterialCommunityIcons name="pencil-outline" size={16} color={colors.primary} />
                      <Text style={styles.smallActionText}>Edit</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        setConfirmDeleteId(goal.id);
                        setMessage(null);
                      }}
                      style={styles.smallAction}
                      accessibilityRole="button"
                      hitSlop={8}
                    >
                      <MaterialCommunityIcons name="trash-can-outline" size={16} color={colors.negative} />
                      <Text style={[styles.smallActionText, styles.deleteText]}>Delete</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <View>
        <SectionTitle title={editingId ? 'Edit goal' : 'Add a new goal'} />
        <View style={styles.form}>
          {!editingId ? (
            <>
              <Text style={styles.label}>Try an idea</Text>
              <View style={styles.suggestionRow}>
                {SUGGESTIONS.map((item) => (
                  <Pressable
                    key={item.title}
                    onPress={() => {
                      setTitle(item.title);
                      setEmoji(item.emoji);
                      setTarget(item.target);
                      setErrors((current) => ({
                        ...current,
                        title: undefined,
                        emoji: undefined,
                        target: undefined,
                      }));
                      setMessage(null);
                    }}
                    style={styles.suggestionChip}
                    accessibilityRole="button"
                    hitSlop={4}
                  >
                    <Text style={styles.suggestionText}>
                      {item.emoji} {item.title}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}

          <FormField
            label="Goal name"
            value={title}
            onChangeText={(value) => {
              setTitle(value);
              if (errors.title) setErrors((c) => ({ ...c, title: undefined }));
            }}
            placeholder="e.g. Bicycle"
            icon="flag-outline"
            error={errors.title}
          />

          <FormField
            label="Target coins"
            value={target}
            onChangeText={(value) => {
              setTarget(value);
              if (errors.target) setErrors((c) => ({ ...c, target: undefined }));
            }}
            placeholder="e.g. 150"
            icon="hand-coin-outline"
            keyboardType="decimal-pad"
            error={errors.target}
          />

          <Text style={styles.label}>Emoji</Text>
          <View style={styles.emojiRow}>
            {EMOJI_OPTIONS.map((option) => (
              <Pressable
                key={option}
                onPress={() => {
                  setEmoji(option);
                  if (errors.emoji) setErrors((c) => ({ ...c, emoji: undefined }));
                }}
                style={[styles.emojiOption, emoji === option && styles.emojiSelected]}
                accessibilityRole="button"
                accessibilityState={{ selected: emoji === option }}
                hitSlop={4}
              >
                <Text style={styles.emojiOptionText}>{option}</Text>
              </Pressable>
            ))}
          </View>
          {errors.emoji ? <Text style={styles.errorText}>{errors.emoji}</Text> : null}

          <FormField
            label="Target date"
            value={targetDate}
            onChangeText={(value) => {
              setTargetDate(value);
              if (errors.targetDate) setErrors((c) => ({ ...c, targetDate: undefined }));
            }}
            placeholder="YYYY-MM-DD (e.g. 2026-12-31)"
            icon="calendar-outline"
            autoCapitalize="none"
            error={errors.targetDate}
          />

          <ActionButton
            label={editingId ? 'Save changes' : 'Create goal'}
            icon={editingId ? 'content-save-outline' : 'plus-circle-outline'}
            variant="warning"
            onPress={handleSaveGoal}
          />
          {editingId ? (
            <ActionButton label="Cancel edit" variant="secondary" onPress={resetForm} />
          ) : null}
        </View>
      </View>

      <ConfirmDialog
        visible={Boolean(deletingGoal)}
        title={`Delete "${deletingGoal?.title ?? ''}"?`}
        message={
          deletingGoal && deletingGoal.saved > 0
            ? `${formatCoins(deletingGoal.saved)} saved will be returned to available coins.`
            : 'This goal will be removed. This cannot be undone.'
        }
        confirmLabel="Delete goal"
        icon="trash-can-outline"
        destructive
        onConfirm={() => deletingGoal && handleDelete(deletingGoal.id)}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  balanceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.accentLight,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  balanceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  balanceStripText: { color: colors.accentDark, fontSize: fontSizes.md, fontWeight: '700' },
  balanceStripAmount: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '800' },
  list: { gap: spacing.md },
  card: {
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
  emojiBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: fontSizes.xxl },
  cardInfo: { flex: 1, minWidth: 130, gap: spacing.xs },
  title: { color: colors.text, fontSize: fontSizes.lg, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: fontSizes.md },
  date: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: '700' },
  completeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  completeText: { color: colors.text, fontSize: fontSizes.xs, fontWeight: '800' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel: { color: colors.muted, fontSize: fontSizes.sm, fontWeight: '600' },
  allocateRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, flexWrap: 'wrap' },
  allocateInputWrap: { flex: 1, minWidth: 130 },
  allocateButton: { minWidth: 120 },
  actionRow: { flexDirection: 'row', gap: spacing.lg },
  smallAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    minHeight: 40,
  },
  smallActionText: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: '800' },
  deleteText: { color: colors.negative },
  form: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: { color: colors.text, fontSize: fontSizes.md, fontWeight: '700' },
  suggestionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  suggestionChip: {
    backgroundColor: colors.primaryLight,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primary,
    minHeight: 40,
    justifyContent: 'center',
  },
  suggestionText: { color: colors.primaryDark, fontSize: fontSizes.sm, fontWeight: '700' },
  errorText: { color: colors.negative, fontSize: fontSizes.sm, fontWeight: '700' },
  emojiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  emojiOption: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emojiSelected: { backgroundColor: colors.accentLight, borderColor: colors.accent, borderWidth: 2 },
  emojiOptionText: { fontSize: fontSizes.xl },
});
