import { DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../context';
import { colors, fontSizes, spacing, theme } from '../utilities';
import { AuthStack } from './AuthStack';
import { MainStack } from './MainStack';

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: theme.colors.primary,
    background: theme.colors.background,
    card: theme.colors.surface,
    text: theme.colors.text,
    border: theme.colors.border,
  },
};

export function AppNavigator() {
  const { user, isLoading } = useAuth();

  return (
    <NavigationContainer theme={navigationTheme}>
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading KidFin...</Text>
        </View>
      ) : user ? (
        <MainStack />
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingText: {
    color: colors.text,
    fontSize: fontSizes.lg,
    fontWeight: '700',
  },
});
