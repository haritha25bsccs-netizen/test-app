import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, ProgressTrack, ScreenHeader, SectionTitle } from '../components';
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

export function GoalsScreen() {
  const { balance, goals, addToGoal, addGoal, updateGoal, deleteGoal } = useKidFin();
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

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="My Goals" subtitle="Save coins for things you want" />

        <View style={styles.balanceStrip}>
          <Text style={styles.balanceStripText}>Available to save</Text>
          <Text style={styles.balanceStripAmount}>{formatCoins(balance)}</Text>
        </View>

        {message ? (
          <View style={[styles.notice, message.error && styles.noticeError]}>
            <Text style={[styles.noticeText, message.error && styles.noticeTextError]} accessibilityRole="alert">
              {message.text}
            </Text>
          </View>
        ) : null}

        <SectionTitle title="Your goals" />
        <View style={styles.list}>
          {goals.map((goal) => {
            const progress = getGoalProgress(goal);
            const complete = progress >= 100;
            const isConfirmingDelete = confirmDeleteId === goal.id;
            return (
              <View key={goal.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.emojiBadge}>
                    <Text style={styles.emoji}>{goal.emoji}</Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.title}>{goal.title}</Text>
                    <Text style={styles.subtitle}>
                      Saved {formatCoins(goal.saved)} of {formatCoins(goal.target)}
                    </Text>
                    <Text style={styles.date}>Target date: {formatTargetDate(goal.targetDate)}</Text>
                  </View>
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
                    <TextInput
                      style={styles.allocateInput}
                      placeholder="Coins"
                      placeholderTextColor={colors.muted}
                      value={amounts[goal.id] ?? ''}
                      onChangeText={(value) => setAmounts((current) => ({ ...current, [goal.id]: value }))}
                      keyboardType="decimal-pad"
                      accessibilityLabel={`Coins to allocate to ${goal.title}`}
                    />
                    <View style={styles.allocateButton}>
                      <ActionButton
                        label="Allocate"
                        variant="primary"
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
                  >
                    <Text style={styles.smallActionText}>Edit</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setConfirmDeleteId(goal.id);
                      setMessage(null);
                    }}
                    style={[styles.smallAction, styles.deleteAction]}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.smallActionText, styles.deleteText]}>Delete</Text>
                  </Pressable>
                </View>

                {isConfirmingDelete ? (
                  <View style={styles.confirmBox}>
                    <Text style={styles.confirmText}>
                      Delete "{goal.title}"? {goal.saved > 0 ? `${formatCoins(goal.saved)} saved will be returned to available coins.` : 'This cannot be undone.'}
                    </Text>
                    <View style={styles.confirmRow}>
                      <Pressable onPress={() => setConfirmDeleteId(null)} style={styles.confirmCancel}>
                        <Text style={styles.confirmCancelText}>Cancel</Text>
                      </Pressable>
                      <Pressable onPress={() => handleDelete(goal.id)} style={styles.confirmDelete}>
                        <Text style={styles.confirmDeleteText}>Delete goal</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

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
                      setErrors((current) => ({ ...current, title: undefined, emoji: undefined, target: undefined }));
                      setMessage(null);
                    }}
                    style={styles.suggestionChip}
                  >
                    <Text style={styles.suggestionText}>
                      {item.emoji} {item.title}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}

          <Text style={styles.label}>Goal name</Text>
          <TextInput
            style={[styles.input, errors.title && styles.inputError]}
            placeholder="e.g. Bicycle"
            placeholderTextColor={colors.muted}
            value={title}
            onChangeText={(value) => {
              setTitle(value);
              if (errors.title) setErrors((c) => ({ ...c, title: undefined }));
            }}
          />
          {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}

          <Text style={styles.label}>Target coins</Text>
          <TextInput
            style={[styles.input, errors.target && styles.inputError]}
            placeholder="e.g. 150"
            placeholderTextColor={colors.muted}
            value={target}
            onChangeText={(value) => {
              setTarget(value);
              if (errors.target) setErrors((c) => ({ ...c, target: undefined }));
            }}
            keyboardType="decimal-pad"
          />
          {errors.target ? <Text style={styles.errorText}>{errors.target}</Text> : null}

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
              >
                <Text style={styles.emojiOptionText}>{option}</Text>
              </Pressable>
            ))}
          </View>
          {errors.emoji ? <Text style={styles.errorText}>{errors.emoji}</Text> : null}

          <Text style={styles.label}>Target date</Text>
          <TextInput
            style={[styles.input, errors.targetDate && styles.inputError]}
            placeholder="YYYY-MM-DD (e.g. 2026-12-31)"
            placeholderTextColor={colors.muted}
            value={targetDate}
            onChangeText={(value) => {
              setTargetDate(value);
              if (errors.targetDate) setErrors((c) => ({ ...c, targetDate: undefined }));
            }}
            autoCapitalize="none"
          />
          {errors.targetDate ? <Text style={styles.errorText}>{errors.targetDate}</Text> : null}

          <ActionButton
            label={editingId ? 'Save changes' : 'Create goal'}
            variant="warning"
            onPress={handleSaveGoal}
          />
          {editingId ? (
            <ActionButton label="Cancel edit" variant="secondary" onPress={resetForm} />
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.xl },
  balanceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  balanceStripText: { color: colors.accentDark, fontSize: fontSizes.md, fontWeight: '700' },
  balanceStripAmount: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '800' },
  notice: { backgroundColor: colors.successLight, borderRadius: borderRadius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.success },
  noticeError: { backgroundColor: colors.negativeLight, borderColor: colors.negative },
  noticeText: { color: colors.successDark, fontSize: fontSizes.sm, fontWeight: '700' },
  noticeTextError: { color: colors.negative },
  list: { gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderColor: colors.border },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  emojiBadge: { width: 48, height: 48, borderRadius: borderRadius.md, backgroundColor: colors.warningLight, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: fontSizes.xxl },
  cardInfo: { flex: 1, gap: spacing.xs },
  title: { color: colors.text, fontSize: fontSizes.lg, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: fontSizes.md },
  date: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: '700' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel: { color: colors.muted, fontSize: fontSizes.sm, fontWeight: '600' },
  allocateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  allocateInput: { flex: 1, minHeight: 44, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, color: colors.text, fontSize: fontSizes.md, backgroundColor: colors.background },
  allocateButton: { minWidth: 120 },
  actionRow: { flexDirection: 'row', gap: spacing.md },
  smallAction: { paddingVertical: spacing.xs },
  smallActionText: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: '800' },
  deleteAction: {},
  deleteText: { color: colors.negative },
  confirmBox: { backgroundColor: colors.warningLight, borderRadius: borderRadius.md, padding: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: colors.warning },
  confirmText: { color: colors.text, fontSize: fontSizes.sm, lineHeight: 18 },
  confirmRow: { flexDirection: 'row', gap: spacing.md, justifyContent: 'flex-end' },
  confirmCancel: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  confirmCancelText: { color: colors.muted, fontSize: fontSizes.sm, fontWeight: '700' },
  confirmDelete: { backgroundColor: colors.negative, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: borderRadius.sm },
  confirmDeleteText: { color: colors.white, fontSize: fontSizes.sm, fontWeight: '800' },
  form: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
  label: { color: colors.text, fontSize: fontSizes.md, fontWeight: '700', marginTop: spacing.xs },
  suggestionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  suggestionChip: { backgroundColor: colors.primaryLight, borderRadius: borderRadius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.primary },
  suggestionText: { color: colors.primaryDark, fontSize: fontSizes.sm, fontWeight: '700' },
  input: { minHeight: 44, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, color: colors.text, fontSize: fontSizes.md, backgroundColor: colors.background },
  inputError: { borderColor: colors.negative, backgroundColor: colors.negativeLight },
  errorText: { color: colors.negative, fontSize: fontSizes.sm, fontWeight: '700' },
  emojiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  emojiOption: { width: 44, height: 44, borderRadius: borderRadius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
  emojiSelected: { backgroundColor: colors.accentLight, borderColor: colors.accent },
  emojiOptionText: { fontSize: fontSizes.xl },
});
