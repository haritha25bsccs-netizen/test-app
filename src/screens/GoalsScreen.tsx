import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, ProgressTrack, ScreenHeader, SectionTitle } from '../components';
import { useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCurrency,
  getGoalProgress,
  spacing,
} from '../utilities';

const QUICK_DEPOSIT = 5;

export function GoalsScreen() {
  const { balance, goals, addToGoal, addGoal } = useKidFin();
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');

  const handleAddGoal = () => {
    const parsedTarget = Number(target);
    if (!title.trim() || !Number.isFinite(parsedTarget) || parsedTarget <= 0) return;
    addGoal(title, parsedTarget);
    setTitle('');
    setTarget('');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Savings goals" subtitle="Put money aside for something big" />

        <View style={styles.balanceStrip}>
          <Text style={styles.balanceStripText}>Available to save</Text>
          <Text style={styles.balanceStripAmount}>{formatCurrency(balance)}</Text>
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
                      {formatCurrency(goal.saved)} of {formatCurrency(goal.target)}
                    </Text>
                  </View>
                </View>
                <ProgressTrack progress={progress} />
                <ActionButton
                  label={complete ? 'Goal reached 🎉' : `Add ${formatCurrency(QUICK_DEPOSIT)}`}
                  variant="primary"
                  disabled={complete || balance < QUICK_DEPOSIT}
                  onPress={() => addToGoal(goal.id, QUICK_DEPOSIT)}
                />
              </View>
            );
          })}
        </View>

        <SectionTitle title="New goal" />
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="What are you saving for?"
            placeholderTextColor={colors.muted}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={styles.input}
            placeholder="Target amount (e.g. 100)"
            placeholderTextColor={colors.muted}
            value={target}
            onChangeText={setTarget}
            keyboardType="decimal-pad"
          />
          <ActionButton
            label="Create goal"
            variant="warning"
            onPress={handleAddGoal}
            disabled={!title.trim() || Number(target) <= 0}
          />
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
    width: 44,
    height: 44,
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
  form: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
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
});
