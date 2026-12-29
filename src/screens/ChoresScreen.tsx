import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, ScreenHeader, SectionTitle } from '../components';
import { useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  getRemainingChores,
  spacing,
} from '../utilities';

export function ChoresScreen() {
  const { chores, completeChore } = useKidFin();
  const remaining = getRemainingChores(chores);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Chores" subtitle="Finish a chore to earn allowance" />

        <View style={styles.summary}>
          <MaterialCommunityIcons name="star-circle-outline" size={22} color={colors.accentDark} />
          <Text style={styles.summaryText}>
            {remaining === 0
              ? 'All chores done — great work!'
              : `${remaining} chore${remaining === 1 ? '' : 's'} left to earn rewards`}
          </Text>
        </View>

        <SectionTitle title="Your list" />
        <View style={styles.list}>
          {chores.map((chore) => (
            <View
              key={chore.id}
              style={[styles.card, chore.completed && styles.completedCard]}
            >
              <View style={styles.cardInfo}>
                <Text style={[styles.title, chore.completed && styles.completedTitle]}>
                  {chore.title}
                </Text>
                <Text style={styles.description}>{chore.description}</Text>
                <Text style={styles.reward}>Earn {formatCoins(chore.reward)}</Text>
              </View>
              <ActionButton
                label={chore.completed ? 'Done ✓' : 'Mark done'}
                variant={chore.completed ? 'secondary' : 'success'}
                disabled={chore.completed}
                onPress={() => completeChore(chore.id)}
              />
            </View>
          ))}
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
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  summaryText: {
    flex: 1,
    color: colors.accentDark,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  list: {
    gap: spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  completedCard: {
    opacity: 0.72,
  },
  cardInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: colors.muted,
  },
  description: {
    color: colors.muted,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
  reward: {
    color: colors.successDark,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
});
