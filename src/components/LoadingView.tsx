import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fontSizes, spacing } from '../utilities';

type LoadingViewProps = {
  message?: string;
  fullScreen?: boolean;
};

export function LoadingView({ message = 'Loading KidFin...', fullScreen = false }: LoadingViewProps) {
  const content = (
    <View style={[styles.content, !fullScreen && styles.inlineContent]} accessibilityRole="progressbar">
      <ActivityIndicator size={fullScreen ? 'large' : 'small'} color={colors.primary} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );

  if (!fullScreen) return content;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  inlineContent: {
    paddingVertical: spacing.xxl,
  },
  text: {
    color: colors.text,
    fontSize: fontSizes.lg,
    fontWeight: '700',
    textAlign: 'center',
  },
});
