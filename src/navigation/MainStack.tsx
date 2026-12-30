import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  FinancialSummaryScreen,
  HistoryScreen,
  InterestScreen,
  ParentApprovalScreen,
  ParentDashboardScreen,
  SaveMoneyScreen,
  SavingsMatchingScreen,
  SpendMoneyScreen,
} from '../screens';
import { colors, fontSizes } from '../utilities';
import { MainTabs } from './MainTabs';
import type { MainStackParamList } from './types';

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainStack() {
  return (
    <Stack.Navigator
      initialRouteName="Main"
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text, fontSize: fontSizes.lg, fontWeight: '800' },
        headerTitleAlign: 'center',
      }}
    >
      <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="SaveMoney"
        component={SaveMoneyScreen}
        options={{ title: 'Save Money' }}
      />
      <Stack.Screen
        name="SpendMoney"
        component={SpendMoneyScreen}
        options={{ title: 'Spend Money' }}
      />
      <Stack.Screen name="Interest" component={InterestScreen} options={{ title: 'Interest' }} />
      <Stack.Screen
        name="ParentDashboard"
        component={ParentDashboardScreen}
        options={{ title: 'Parent Dashboard' }}
      />
      <Stack.Screen
        name="ParentApproval"
        component={ParentApprovalScreen}
        options={{ title: 'Parent Approval' }}
      />
      <Stack.Screen
        name="SavingsMatching"
        component={SavingsMatchingScreen}
        options={{ title: 'Savings Matching' }}
      />
      <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'History' }} />
      <Stack.Screen name="FinancialSummary" component={FinancialSummaryScreen} options={{ title: 'Financial Summary' }} />
    </Stack.Navigator>
  );
}



