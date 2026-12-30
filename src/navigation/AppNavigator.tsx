import { DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';

import { LoadingView } from '../components';
import { useAuth, useKidFin } from '../context';
import { colors, theme } from '../utilities';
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
  const { user, isLoading: authLoading } = useAuth();
  const { isLoading: moneyLoading } = useKidFin();

  return (
    <NavigationContainer theme={navigationTheme}>
      {authLoading || (user && moneyLoading) ? (
        <LoadingView
          fullScreen
          message={authLoading ? 'Opening KidFin...' : 'Loading your coins...'}
        />
      ) : user ? (
        <MainStack />
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}
