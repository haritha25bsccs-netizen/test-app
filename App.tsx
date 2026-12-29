import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, KidFinProvider } from './src/context';
import { AppNavigator } from './src/navigation';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <KidFinProvider>
          <AppNavigator />
          <StatusBar style="dark" />
        </KidFinProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
