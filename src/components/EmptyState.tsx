import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ActionButton } from './ActionButton';
import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type EmptyStateProps = {
  icon?: IconName;
  emoji?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
  tint?: string;
};

export function EmptyState({
  icon = 'star-box-outline',
  emoji,
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
  tint = colors.accentLight,
}: EmptyStateProps) {
  return (
    <View style={[styles.card, compact && styles.compactCard]}>
      <View style={[styles.badge, { backgroundColor: tint }, compact && styles.compactBadge]}>
        {emoji ? (
          <Text style={styles.emoji}>{emoji}</Text>
        ) : (
          <MaterialCommunityIcons name={icon} size={compact ? 24 : 32} color={colors.primaryDark} />
        )}
      </View>
      <Text style={[styles.title, compact && styles.compactTitle]}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <ActionButton label={actionLabel} variant="primary" onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  compactCard: {
    padding: spacing.lg,
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  compactBadge: {
    width: 48,
    height: 48,
  },
  emoji: {
    fontSize: fontSizes.title,
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '800',
    textAlign: 'center',
  },
  compactTitle: {
    fontSize: fontSizes.lg,
  },
  description: {
    color: colors.muted,
    fontSize: fontSizes.md,
    textAlign: 'center',
    lineHeight: 20,
  },
  action: {
    marginTop: spacing.sm,
    alignSelf: 'stretch',
  },
});
