import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootTabParamList = {
  Home: undefined;
  Chores: undefined;
  Goals: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  Welcome: undefined;
  Login: { email?: string } | undefined;
  Register: undefined;
};

export type MainStackParamList = {
  Main: NavigatorScreenParams<RootTabParamList> | undefined;
  SaveMoney: undefined;
  SpendMoney: undefined;
  Interest: undefined;
  ParentDashboard: undefined;
  ParentApproval: undefined;
  SavingsMatching: undefined;
  History: undefined;
  FinancialSummary: undefined;
};



