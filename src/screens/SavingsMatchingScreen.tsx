import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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

const MATCH_OPTIONS = [0.25, 0.5, 1];

function roundCoins(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function SavingsMatchingScreen() {
  const { user } = useAuth();
  const { balance, goals, addToGoal } = useKidFin();
  const [matchRate, setMatchRate] = useState(0.5);
  const [matchedGoalIds, setMatchedGoalIds] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const totalSaved = getTotalSaved(goals);

  const handleMatch = (goalId: string) => {
    const goal = goals.find((item) => item.id === goalId);
    if (!goal) return;
    if (matchedGoalIds[goalId]) {
      setMessage({ text: "You already added a parent match for " + goal.title + " in this visit.", error: true });
      return;
    }

    const remaining = Math.max(0, roundCoins(goal.target - goal.saved));
    const desiredMatch = roundCoins(Math.min(remaining, roundCoins(goal.saved * matchRate)));
    if (desiredMatch <= 0) {
      setMessage({ text: goal.title + " has no room for a match right now.", error: true });
      return;
    }
    if (balance <= 0) {
      setMessage({ text: 'No available coins to match right now.', error: true });
      return;
    }

    const matchAmount = roundCoins(Math.min(desiredMatch, balance));
    if (matchAmount <= 0) {
      setMessage({ text: 'Not enough available coins for this match.', error: true });
      return;
    }

    addToGoal(goalId, matchAmount);
    setMatchedGoalIds((current) => ({ ...current, [goalId]: true }));
    setMessage({
      text: "Matched " + formatCoins(matchAmount) + " into " + goal.title + ". This moved virtual coins from available coins into savings (no extra coins created).",
      error: false,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Savings Matching"
          subtitle={"Help " + (user?.childName ?? 'your child') + " grow savings with a virtual parent match"}
        />

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total saved across goals</Text>
          <Text style={styles.summaryValue}>{formatCoins(totalSaved)}</Text>
          <Text style={styles.summaryNote}>
            Matching moves coins from available coins into a goal. It does not create new coins.
          </Text>
        </View>

        <SectionTitle title="Choose a match rate" />
        <View style={styles.rateRow}>
          {MATCH_OPTIONS.map((option) => {
            const selected = option === matchRate;
            return (
              <Text
                key={option}
                onPress={() => setMatchRate(option)}
                style={[styles.rateChip, selected && styles.rateChipSelected]}
                accessibilityRole="button"
              >
                {Math.round(option * 100)}%
              </Text>
            );
          })}
        </View>

        {message ? (
          <View style={[styles.messageCard, message.error && styles.messageCardError]}>
            <Text style={[styles.messageText, message.error && styles.messageTextError]} accessibilityRole="alert">
              {message.text}
            </Text>
          </View>
        ) : null}

        <SectionTitle title="Match a goal" />
        <View style={styles.list}>
          {goals.map((goal) => {
            const progress = getGoalProgress(goal);
            const remaining = Math.max(0, roundCoins(goal.target - goal.saved));
            const matchAmount = roundCoins(Math.min(remaining, roundCoins(goal.saved * matchRate), balance));
            const alreadyMatched = Boolean(matchedGoalIds[goal.id]);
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
                  </View>
                </View>
                <ProgressTrack progress={progress} />
                <View style={styles.row}>
                  <Text style={styles.rowLabel}>Parent match ({Math.round(matchRate * 100)}%)</Text>
                  <Text style={styles.rowValue}>{formatCoins(Math.max(0, matchAmount))}</Text>
                </View>
                <ActionButton
                  label={alreadyMatched ? 'Match added' : ('Match ' + formatCoins(Math.max(0, matchAmount)))}
                  variant="primary"
                  disabled={alreadyMatched || matchAmount <= 0}
                  onPress={() => handleMatch(goal.id)}
                />
              </View>
            );
          })}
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
  rateRow: { flexDirection: 'row', gap: spacing.sm },
  rateChip: { flex: 1, textAlign: 'center', paddingVertical: spacing.md, borderRadius: borderRadius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, color: colors.text, fontSize: fontSizes.md, fontWeight: '800', overflow: 'hidden' },
  rateChipSelected: { backgroundColor: colors.accentLight, borderColor: colors.accent, color: colors.accentDark },
  messageCard: { backgroundColor: colors.successLight, borderRadius: borderRadius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.success },
  messageCardError: { backgroundColor: colors.negativeLight, borderColor: colors.negative },
  messageText: { color: colors.successDark, fontSize: fontSizes.sm, fontWeight: '700' },
  messageTextError: { color: colors.negative },
  list: { gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderColor: colors.border },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  emojiBadge: { width: 48, height: 48, borderRadius: borderRadius.md, backgroundColor: colors.warningLight, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: fontSizes.xxl },
  cardInfo: { flex: 1, gap: spacing.xs },
  title: { color: colors.text, fontSize: fontSizes.lg, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: fontSizes.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  rowLabel: { color: colors.muted, fontSize: fontSizes.sm, fontWeight: '700' },
  rowValue: { color: colors.text, fontSize: fontSizes.md, fontWeight: '800' },
});
