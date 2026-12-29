import { StyleSheet, Text, View } from 'react-native';

import { borderRadius, colors, fontSizes, spacing } from '../utilities';

/** Colourful piggy-bank illustration built from themed primitives (no image assets needed). */
export function PiggyBankIllustration() {
  return (
    <View style={styles.canvas}>
      <View style={styles.backdrop} />

      {/* Confetti dots */}
      <View style={[styles.dot, styles.greenDot]} />
      <View style={[styles.dot, styles.orangeDot]} />
      <View style={[styles.dot, styles.yellowDot]} />
      <View style={[styles.dot, styles.purpleDot]} />

      {/* Ear, tail and legs sit behind the body */}
      <View style={styles.ear} />
      <View style={styles.tail} />
      <View style={styles.backLeg} />
      <View style={styles.frontLeg} />

      {/* Pig body */}
      <View style={styles.body}>
        <View style={styles.slot} />
      </View>

      {/* Face */}
      <View style={styles.snout}>
        <View style={styles.nostrilLeft} />
        <View style={styles.nostrilRight} />
      </View>
      <View style={styles.eye}>
        <View style={styles.pupil} />
      </View>
      <View style={styles.cheek} />

      {/* Coin dropping into the slot */}
      <View style={styles.coin}>
        <Text style={styles.coinText}>$</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    width: 220,
    height: 190,
    alignSelf: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: spacing.xs,
    left: 20,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: colors.accentLight,
  },
  dot: {
    position: 'absolute',
    borderRadius: borderRadius.pill,
  },
  greenDot: {
    top: 24,
    left: 16,
    width: 12,
    height: 12,
    backgroundColor: colors.success,
  },
  orangeDot: {
    top: 48,
    right: 14,
    width: 10,
    height: 10,
    backgroundColor: colors.warning,
  },
  yellowDot: {
    top: 146,
    left: 22,
    width: 14,
    height: 14,
    backgroundColor: colors.accent,
  },
  purpleDot: {
    top: 150,
    right: 18,
    width: 10,
    height: 10,
    backgroundColor: colors.primaryLight,
  },
  ear: {
    position: 'absolute',
    top: 46,
    left: 54,
    width: 30,
    height: 30,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primaryDark,
    transform: [{ rotate: '-22deg' }],
  },
  tail: {
    position: 'absolute',
    top: 100,
    left: 24,
    width: 18,
    height: 18,
    borderRadius: borderRadius.pill,
    borderWidth: 4,
    borderColor: colors.warning,
  },
  backLeg: {
    position: 'absolute',
    top: 138,
    left: 58,
    width: 22,
    height: 24,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primaryDark,
  },
  frontLeg: {
    position: 'absolute',
    top: 138,
    left: 136,
    width: 22,
    height: 24,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primaryDark,
  },
  body: {
    position: 'absolute',
    top: 58,
    left: 36,
    width: 148,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primary,
  },
  slot: {
    position: 'absolute',
    top: 8,
    left: 56,
    width: 36,
    height: 6,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.primaryDark,
  },
  snout: {
    position: 'absolute',
    top: 92,
    left: 162,
    width: 44,
    height: 32,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  nostrilLeft: {
    width: 5,
    height: 8,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.primaryDark,
  },
  nostrilRight: {
    width: 5,
    height: 8,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.primaryDark,
  },
  eye: {
    position: 'absolute',
    top: 84,
    left: 144,
    width: 12,
    height: 12,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pupil: {
    width: 6,
    height: 6,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.text,
  },
  cheek: {
    position: 'absolute',
    top: 108,
    left: 126,
    width: 14,
    height: 8,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.warning,
  },
  coin: {
    position: 'absolute',
    top: spacing.xs,
    left: 89,
    width: 42,
    height: 42,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.accent,
    borderWidth: 3,
    borderColor: colors.warning,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinText: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '800',
  },
});
