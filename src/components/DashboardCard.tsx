import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type DashboardCardProps = {
  title: string;
  subtitle: string;
  icon: IconName;
  accent: string;
  iconColor?: string;
  onPress: () => void;
};

export function DashboardCard({
  title,
  subtitle,
  icon,
  accent,
  iconColor = colors.primaryDark,
  onPress,
}: DashboardCardProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={2}
      accessibilityRole="button"
      accessibilityLabel={`${title}: ${subtitle}`}
      android_ripple={{ color: 'rgba(124, 58, 237, 0.12)' }}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.cardTop}>
        <View style={[styles.iconWrap, { backgroundColor: accent }]}>
          <MaterialCommunityIcons name={icon} size={26} color={iconColor} />
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color={colors.muted} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 145,
    maxWidth: 260,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.muted,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
});
