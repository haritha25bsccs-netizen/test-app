import { StyleSheet, Text, View } from 'react-native';

import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type ProgressTrackProps = {
  progress: number;
};

export function ProgressTrack({ progress }: ProgressTrackProps) {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <View style={styles.row}>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${clamped}%` }]} />
      </View>
      <Text style={styles.label}>{clamped}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  track: {
    flex: 1,
    height: 10,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.primaryLight,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: borderRadius.pill,
    backgroundColor: colors.success,
  },
  label: {
    color: colors.muted,
    fontSize: fontSizes.sm,
    fontWeight: '700',
    minWidth: 34,
    textAlign: 'right',
  },
});
