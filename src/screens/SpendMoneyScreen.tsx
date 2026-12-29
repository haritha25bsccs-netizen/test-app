import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader, SectionTitle } from '../components';
import { useKidFin } from '../context';
import {
  borderRadius,
  colors,
  fontSizes,
  formatCoins,
  spacing,
} from '../utilities';

const treats = [
  { id: 'ice-cream', title: 'Ice Cream', emoji: '🍦', price: 5 },
  { id: 'comic', title: 'Comic Book', emoji: '📚', price: 8 },
  { id: 'toy', title: 'Small Toy', emoji: '🧸', price: 12 },
  { id: 'movie', title: 'Movie Ticket', emoji: '🎬', price: 15 },
];

export function SpendMoneyScreen() {
  const { balance, spendCoins } = useKidFin();
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const handleSpend = (title: string, price: number) => {
    if (price > balance) {
      setMessage({
        text: `You need ${formatCoins(price - balance)} more coins for ${title}.`,
        error: true,
      });
      return;
    }

    const ok = spendCoins(price, title);
    setMessage(
      ok
        ? { text: `Enjoy your ${title}! You spent ${formatCoins(price)}.`, error: false }
        : { text: 'Could not complete that purchase. Please try again.', error: true },
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Spend Money" subtitle="Pick a treat with your coins" />

        <View style={styles.balanceStrip}>
          <Text style={styles.balanceLabel}>Available coins</Text>
          <Text style={styles.balanceAmount}>{formatCoins(balance)}</Text>
        </View>

        {message ? (
          <View
            style={[styles.banner, message.error ? styles.errorBanner : styles.successBanner]}
          >
            <Text style={[styles.bannerText, message.error && styles.errorText]}>
              {message.text}
            </Text>
          </View>
        ) : null}

        <SectionTitle title="Treats" />
        <View style={styles.list}>
          {treats.map((treat) => {
            const affordable = balance >= treat.price;
            return (
              <View key={treat.id} style={styles.card}>
                <View style={styles.emojiBadge}>
                  <Text style={styles.emoji}>{treat.emoji}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.title}>{treat.title}</Text>
                  <Text style={styles.price}>{formatCoins(treat.price)}</Text>
                </View>
                <Pressable
                  onPress={() => handleSpend(treat.title, treat.price)}
                  disabled={!affordable}
                  accessibilityRole="button"
                  accessibilityLabel={`Buy ${treat.title}`}
                  style={[styles.buyButton, !affordable && styles.buyButtonDisabled]}
                >
                  <Text style={styles.buyText}>{affordable ? 'Buy' : 'Save up'}</Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        <View style={styles.tip}>
          <Text style={styles.tipText}>
            💡 Tip: Saving first helps your coins grow with interest before you spend!
          </Text>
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
  balanceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.warningLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  balanceLabel: {
    color: colors.warningDark,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  balanceAmount: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '800',
  },
  banner: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
  },
  successBanner: {
    backgroundColor: colors.successLight,
    borderColor: colors.success,
  },
  errorBanner: {
    backgroundColor: colors.negativeLight,
    borderColor: colors.negative,
  },
  bannerText: {
    color: colors.successDark,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  errorText: {
    color: colors.negative,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emojiBadge: {
    width: 46,
    height: 46,
    borderRadius: borderRadius.md,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: fontSizes.xxl,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },
  price: {
    color: colors.warningDark,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  buyButton: {
    backgroundColor: colors.warning,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  buyButtonDisabled: {
    opacity: 0.45,
  },
  buyText: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  tip: {
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
  },
  tipText: {
    color: colors.accentDark,
    fontSize: fontSizes.md,
    lineHeight: 20,
    fontWeight: '600',
  },
});
