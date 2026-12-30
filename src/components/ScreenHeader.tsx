import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  tint?: string;
  iconColor?: string;
};

export function ScreenHeader({
  title,
  subtitle,
  icon,
  tint = colors.primaryLight,
  iconColor = colors.primaryDark,
}: ScreenHeaderProps) {
  return (
    <View style={styles.container}>
      {icon ? (
        <View style={[styles.badge, { backgroundColor: tint }]}>
          <MaterialCommunityIcons name={icon} size={26} color={iconColor} />
        </View>
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.title,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.muted,
    fontSize: fontSizes.md,
    lineHeight: 21,
  },
});
