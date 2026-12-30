import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, MoneyProvider } from './src/context';
import { AppNavigator } from './src/navigation';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <MoneyProvider>
          <AppNavigator />
          <StatusBar style="dark" />
        </MoneyProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
