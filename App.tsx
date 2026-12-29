import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { KidFinProvider, RegistrationProvider } from './src/context';
import { AppNavigator } from './src/navigation';

export default function App() {
  return (
    <SafeAreaProvider>
      <KidFinProvider>
        <RegistrationProvider>
          <AppNavigator />
          <StatusBar style="dark" />
        </RegistrationProvider>
      </KidFinProvider>
    </SafeAreaProvider>
  );
}
