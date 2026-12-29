import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { KidFinProvider } from './src/context';
import { AppNavigator } from './src/navigation';

export default function App() {
  return (
    <SafeAreaProvider>
      <KidFinProvider>
        <AppNavigator />
        <StatusBar style="dark" />
      </KidFinProvider>
    </SafeAreaProvider>
  );
}
