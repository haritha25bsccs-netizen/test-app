import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';

import {
  ActionButton,
  ConfirmDialog,
  FeedbackBanner,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  SectionTitle,
  StatCard,
} from '../components';
import { useAuth, useKidFin } from '../context';
import type { MainStackParamList } from '../navigation/types';
import { colors, fontSizes, formatCoins, getTotalEarned, getTotalSaved, spacing } from '../utilities';

export function ProfileScreen() {
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const { user, logout } = useAuth();
  const { balance, chores, goals, transactions, resetDemoData, isLoading } = useKidFin();
  const [loggingOut, setLoggingOut] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  const handleReset = () => {
    setConfirmReset(false);
    resetDemoData();
    setNotice('Demo data restored. Your chores, goals and coin activity are back to the starting point.');
  };

  if (isLoading) {
    return (
      <ScreenContainer edges={['top']}>
        <LoadingView message="Loading your profile..." />
      </ScreenContainer>
    );
  }

  const approvedChores = chores.filter((chore) => chore.status === 'approved').length;

  return (
    <ScreenContainer edges={['top']}>
      <ScreenHeader
        title="KidFin"
        subtitle="Your finance dashboard"
        icon="account-circle-outline"
        tint={colors.primaryLight}
      />

      <View style={styles.avatarCard}>
        <View style={styles.avatar}>
          <MaterialCommunityIcons name="account-child" size={34} color={colors.primary} />
        </View>
        <View style={styles.avatarInfo}>
          <Text style={styles.name}>{user?.childName ?? 'KidFin explorer'}</Text>
          <Text style={styles.role}>⭐ Junior saver</Text>
        </View>
        <View style={styles.balancePill}>
          <Text style={styles.balance}>{formatCoins(balance)}</Text>
        </View>
      </View>

      {notice ? <FeedbackBanner message={notice} tone="success" /> : null}

      <View>
        <SectionTitle title="Summary" />
        <View style={styles.statGrid}>
          <StatCard
            label="Chores approved"
            value={`${approvedChores} / ${chores.length}`}
            tint={colors.successLight}
            icon="clipboard-check-outline"
            iconColor={colors.successDark}
            valueColor={colors.successDark}
          />
          <StatCard
            label="Total earned"
            value={formatCoins(getTotalEarned(transactions))}
            tint={colors.accentLight}
            icon="star-circle-outline"
            iconColor={colors.accentDark}
            valueColor={colors.accentDark}
          />
          <StatCard
            label="Saved for goals"
            value={formatCoins(getTotalSaved(goals))}
            tint={colors.primaryLight}
            icon="piggy-bank-outline"
            iconColor={colors.primaryDark}
            valueColor={colors.primaryDark}
          />
          <StatCard
            label="Savings goals"
            value={String(goals.length)}
            tint={colors.warningLight}
            icon="target"
            iconColor={colors.warningDark}
            valueColor={colors.warningDark}
          />
        </View>
      </View>

      <View>
        <SectionTitle title="Explore" />
        <View style={styles.linkGrid}>
          <LinkCell>
            <ActionButton
              label="History"
              icon="history"
              variant="secondary"
              compact
              onPress={() => navigation.navigate('History')}
            />
          </LinkCell>
          <LinkCell>
            <ActionButton
              label="Summary"
              icon="chart-box-outline"
              variant="primary"
              compact
              onPress={() => navigation.navigate('FinancialSummary')}
            />
          </LinkCell>
          <LinkCell>
            <ActionButton
              label="Parent area"
              icon="account-supervisor-outline"
              variant="success"
              compact
              onPress={() => navigation.navigate('ParentDashboard')}
            />
          </LinkCell>
        </View>
      </View>

      <View>
        <SectionTitle title="Account" />
        <View style={styles.card}>
          <SummaryRow icon="account-child-outline" label="Child" value={user?.childName ?? '—'} />
          <SummaryRow icon="account-supervisor-outline" label="Parent" value={user?.parentName ?? '—'} />
          <SummaryRow icon="email-outline" label="Email" value={user?.email ?? '—'} />
          <ActionButton
            label={loggingOut ? 'Logging out...' : 'Log Out'}
            icon="logout"
            loading={loggingOut}
            variant="primary"
            onPress={handleLogout}
          />
        </View>
      </View>

      <View>
        <SectionTitle title="Demo data" />
        <View style={[styles.card, { backgroundColor: colors.warningLight, borderColor: colors.warning }]}>
          <Text style={styles.note}>
            💾 Your chores, goals, coins and history are saved on this device for each child and
            restored when you reopen KidFin. You can reset the sample data anytime.
          </Text>
          <ActionButton
            label="Reset demo data"
            icon="refresh"
            variant="warning"
            onPress={() => setConfirmReset(true)}
          />
        </View>
      </View>

      <ConfirmDialog
        visible={confirmReset}
        title="Reset demo data?"
        message="This will replace your current chores, goals, coins and transaction history with the original sample data."
        confirmLabel="Reset data"
        icon="refresh"
        destructive
        onConfirm={handleReset}
        onCancel={() => setConfirmReset(false)}
      />
    </ScreenContainer>
  );
}

function LinkCell({ children }: { children: ReactNode }) {
  return <View style={styles.linkCell}>{children}</View>;
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: 'account-child-outline' | 'account-supervisor-outline' | 'email-outline';
  label: string;
  value: string;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <MaterialCommunityIcons name={icon} size={18} color={colors.primary} />
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Text style={styles.rowValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    flexWrap: 'wrap',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInfo: {
    flex: 1,
    minWidth: 110,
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
  balancePill: {
    backgroundColor: colors.accentLight,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  balance: {
    color: colors.primaryDark,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  linkGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  linkCell: {
    flex: 1,
    minWidth: 120,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  rowLabel: {
    color: colors.muted,
    fontSize: fontSizes.md,
  },
  rowValue: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
    flexShrink: 1,
    textAlign: 'right',
  },
  note: {
    color: colors.text,
    fontSize: fontSizes.md,
    lineHeight: 21,
  },
});
