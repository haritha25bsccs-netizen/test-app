import { MaterialCommunityIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';
import type { ComponentProps } from 'react';

import { ChoresScreen, GoalsScreen, HomeScreen, ProfileScreen } from '../screens';
import { colors, theme } from '../utilities';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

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

const tabs: { name: keyof RootTabParamList; label: string; icon: IconName }[] = [
  { name: 'Home', label: 'Home', icon: 'home-outline' },
  { name: 'Chores', label: 'Chores', icon: 'clipboard-check-outline' },
  { name: 'Goals', label: 'Goals', icon: 'piggy-bank-outline' },
  { name: 'Profile', label: 'Profile', icon: 'account-circle-outline' },
];

export function AppNavigator() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
        }}
      >
        {tabs.map(({ name, label, icon }) => (
          <Tab.Screen
            key={name}
            name={name}
            options={{
              title: label,
              tabBarIcon: ({ color, size }) => (
                <MaterialCommunityIcons name={icon} size={size} color={color} />
              ),
            }}
          >
            {() => {
              switch (name) {
                case 'Home':
                  return <HomeScreen />;
                case 'Chores':
                  return <ChoresScreen />;
                case 'Goals':
                  return <GoalsScreen />;
                case 'Profile':
                  return <ProfileScreen />;
              }
            }}
          </Tab.Screen>
        ))}
      </Tab.Navigator>
    </NavigationContainer>
  );
}
