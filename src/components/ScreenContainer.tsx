import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, useResponsive } from '../utilities';

type ScreenContainerProps = {
  children: ReactNode;
  hasInputs?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  /** Use ['top'] inside bottom tab screens to avoid doubled iOS bottom inset. */
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
};

/** Consistent safe-area, keyboard-safe, responsive scroll container for every screen. */
export function ScreenContainer({
  children,
  hasInputs = false,
  contentStyle,
  edges = ['top', 'bottom'],
}: ScreenContainerProps) {
  const { horizontalPadding, contentMaxWidth } = useResponsive();

  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: contentMaxWidth,
            alignSelf: 'center',
            width: '100%',
          },
          contentStyle,
        ]}
        keyboardShouldPersistTaps={hasInputs ? 'handled' : 'never'}
        keyboardDismissMode={hasInputs ? 'on-drag' : 'none'}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: 20,
    paddingBottom: 32,
    gap: 20,
  },
});
