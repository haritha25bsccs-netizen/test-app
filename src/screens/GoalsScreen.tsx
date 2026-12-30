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

const QUICK_DEPOSIT = 5;
const SUGGESTIONS = [
  { title: 'Bicycle', emoji: '🚲', target: '150' },
  { title: 'Toy', emoji: '🧸', target: '30' },
  { title: 'Story book', emoji: '📚', target: '20' },
  { title: 'School Bag', emoji: '🎒', target: '45' },
];
const EMOJI_OPTIONS = ['🚲', '🧸', '📚', '🎒', '🎮', '🎧', '⭐'];

export function GoalsScreen() {
  const { balance, goals, addToGoal, addGoal } = useKidFin();
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [targetDate, setTargetDate] = useState('');
  const [errors, setErrors] = useState<GoalInputErrors>({});
  const [message, setMessage] = useState<string | null>(null);

  const handleAddGoal = () => {
    const { errors: nextErrors, parsedTarget } = validateGoalInput({
      title,
      target,
      emoji,
      targetDate,
    });
    if (Object.values(nextErrors).some(Boolean) || parsedTarget === undefined) {
      setErrors(nextErrors);
      setMessage('Please fix the highlighted fields to add a goal.');
      return;
    }

    addGoal(title, parsedTarget, emoji, targetDate);
    setTitle('');
    setTarget('');
    setEmoji('🎯');
    setTargetDate('');
    setErrors({});
    setMessage(`Goal "${title.trim()}" added!`);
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

        <SectionTitle title="Your goals" />
        <View style={styles.list}>
          {goals.map((goal) => {
            const progress = getGoalProgress(goal);
            const complete = progress >= 100;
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
                <ActionButton
                  label={complete ? 'Goal reached 🎉' : `Add ${formatCoins(QUICK_DEPOSIT)}`}
                  variant="primary"
                  disabled={complete || balance < QUICK_DEPOSIT}
                  onPress={() => addToGoal(goal.id, QUICK_DEPOSIT)}
                />
              </View>
            );
          })}
        </View>

        <SectionTitle title="Add a new goal" />
        <View style={styles.form}>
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

          <Text style={styles.label}>Goal name</Text>
          <TextInput
            style={[styles.input, errors.title && styles.inputError]}
            placeholder="e.g. Bicycle"
            placeholderTextColor={colors.muted}
            value={title}
            onChangeText={(value) => {
              setTitle(value);
              if (errors.title) setErrors((c) => ({ ...c, title: undefined }));
              setMessage(null);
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
              setMessage(null);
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
                  setMessage(null);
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
              setMessage(null);
            }}
            autoCapitalize="none"
          />
          {errors.targetDate ? <Text style={styles.errorText}>{errors.targetDate}</Text> : null}

          {message ? <Text style={styles.message} accessibilityRole="alert">{message}</Text> : null}

          <ActionButton label="Create goal" variant="warning" onPress={handleAddGoal} />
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
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  balanceStripText: {
    color: colors.accentDark,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  balanceStripAmount: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '800',
  },
  list: {
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  emojiBadge: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: fontSizes.xxl,
  },
  cardInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.muted,
    fontSize: fontSizes.md,
  },
  date: {
    color: colors.primary,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    color: colors.muted,
    fontSize: fontSizes.sm,
    fontWeight: '600',
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  suggestionChip: {
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  suggestionText: {
    color: colors.primaryDark,
    fontSize: fontSizes.sm,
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
  errorText: {
    color: colors.negative,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
  emojiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  emojiOption: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emojiSelected: {
    backgroundColor: colors.accentLight,
    borderColor: colors.accent,
  },
  emojiOptionText: {
    fontSize: fontSizes.xl,
  },
  message: {
    color: colors.successDark,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
});
