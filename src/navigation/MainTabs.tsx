import { MaterialCommunityIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChoresScreen, GoalsScreen, HomeScreen, ProfileScreen } from '../screens';
import { borderRadius, colors } from '../utilities';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const tabs: { name: keyof RootTabParamList; label: string; icon: IconName; activeIcon: IconName }[] = [
  { name: 'Home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { name: 'Chores', label: 'Chores', icon: 'clipboard-list-outline', activeIcon: 'clipboard-check' },
  { name: 'Goals', label: 'Goals', icon: 'piggy-bank-outline', activeIcon: 'piggy-bank' },
  { name: 'Profile', label: 'Profile', icon: 'account-circle-outline', activeIcon: 'account-circle' },
];

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 64,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '800',
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
      }}
    >
      {tabs.map(({ name, label, icon, activeIcon }) => (
        <Tab.Screen
          key={name}
          name={name}
          options={{
            title: label,
            tabBarIcon: ({ color, size, focused }) => (
              <View style={[styles.iconWrap, focused && styles.activeIconWrap]}>
                <MaterialCommunityIcons
                  name={focused ? activeIcon : icon}
                  size={focused ? size + 2 : size}
                  color={color}
                />
              </View>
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
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 30,
    borderRadius: borderRadius.md,
  },
  activeIconWrap: {
    backgroundColor: colors.primaryLight,
  },
});
