import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type FeedbackBannerProps = {
  message: string;
  tone?: 'success' | 'error' | 'info';
};

const tones = {
  success: {
    background: colors.successLight,
    border: colors.success,
    text: colors.successDark,
    icon: 'check-circle-outline' as const,
  },
  error: {
    background: colors.negativeLight,
    border: colors.negative,
    text: colors.negative,
    icon: 'alert-circle-outline' as const,
  },
  info: {
    background: colors.primaryLight,
    border: colors.primary,
    text: colors.primaryDark,
    icon: 'information-outline' as const,
  },
};

export function FeedbackBanner({ message, tone = 'success' }: FeedbackBannerProps) {
  const style = tones[tone];

  return (
    <View
      style={[
        styles.banner,
        { backgroundColor: style.background, borderColor: style.border },
      ]}
      accessibilityRole="alert"
    >
      <MaterialCommunityIcons name={style.icon} size={22} color={style.text} />
      <Text style={[styles.text, { color: style.text }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
  },
  text: {
    flex: 1,
    fontSize: fontSizes.sm,
    fontWeight: '700',
    lineHeight: 19,
  },
});
