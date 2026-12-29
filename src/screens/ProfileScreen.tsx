import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, ScreenHeader, SectionTitle } from '../components';
import { useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCurrency,
  getTotalEarned,
  getTotalSaved,
  spacing,
} from '../utilities';

export function ProfileScreen() {
  const { balance, chores, goals, transactions, resetDemoData } = useKidFin();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="KidFin" subtitle="Your finance dashboard" />

        <View style={styles.avatarCard}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account-child" size={34} color={colors.primary} />
          </View>
          <View style={styles.avatarInfo}>
            <Text style={styles.name}>Alex</Text>
            <Text style={styles.role}>Junior saver</Text>
          </View>
          <Text style={styles.balance}>{formatCurrency(balance)}</Text>
        </View>

        <SectionTitle title="Summary" />
        <View style={styles.card}>
          <SummaryRow label="Chores completed" value={`${chores.filter((c) => c.completed).length} / ${chores.length}`} />
          <SummaryRow label="Total earned" value={formatCurrency(getTotalEarned(transactions))} />
          <SummaryRow label="Saved for goals" value={formatCurrency(getTotalSaved(goals))} />
          <SummaryRow label="Savings goals" value={String(goals.length)} />
        </View>

        <SectionTitle title="Demo data" />
        <View style={styles.card}>
          <Text style={styles.note}>
            KidFin starts with sample chores, goals and activity held in memory. Data resets when
            the app is reloaded.
          </Text>
          <ActionButton label="Reset demo data" variant="warning" onPress={resetDemoData} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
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
  avatarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.xxl,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '800',
  },
  role: {
    color: colors.muted,
    fontSize: fontSizes.md,
  },
  balance: {
    color: colors.primary,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    color: colors.muted,
    fontSize: fontSizes.md,
  },
  rowValue: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  note: {
    color: colors.muted,
    fontSize: fontSizes.md,
    lineHeight: 20,
  },
});
