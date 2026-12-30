import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type StatCardProps = {
  label: string;
  value: string;
  tint?: string;
  icon?: IconName;
  iconColor?: string;
  valueColor?: string;
  note?: string;
  maxWidth?: number;
};

/** Colourful, responsive metric card used on dashboards and summaries. */
export function StatCard({
  label,
  value,
  tint = colors.primaryLight,
  icon,
  iconColor = colors.primaryDark,
  valueColor = colors.text,
  note,
  maxWidth = 260,
}: StatCardProps) {
  return (
    <View style={[styles.card, { backgroundColor: tint, maxWidth }]}>
      <View style={styles.header}>
        {icon ? (
          <View style={[styles.iconBadge, { backgroundColor: colors.whiteOverlay }]}>
            <MaterialCommunityIcons name={icon} size={18} color={iconColor} />
          </View>
        ) : null}
        <Text style={[styles.label, icon && styles.labelWithIcon]}>{label}</Text>
      </View>
      <Text style={[styles.value, { color: valueColor }]} numberOfLines={1}>
        {value}
      </Text>
      {note ? <Text style={styles.note}>{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 140,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
    color: colors.muted,
    fontSize: fontSizes.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  labelWithIcon: {
    color: colors.text,
    fontSize: fontSizes.sm,
    textTransform: 'none',
  },
  value: {
    fontSize: fontSizes.xxl,
    fontWeight: '800',
  },
  note: {
    color: colors.muted,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
});
