import { MaterialCommunityIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { ComponentProps, ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChoresScreen, GoalsScreen, HomeScreen, ProfileScreen } from '../screens';
import { borderRadius, colors } from '../utilities';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const tabs: {
  name: keyof RootTabParamList;
  label: string;
  icon: IconName;
  activeIcon: IconName;
  component: ComponentType;
}[] = [
  { name: 'Home', label: 'Home', icon: 'home-outline', activeIcon: 'home', component: HomeScreen },
  {
    name: 'Chores',
    label: 'Chores',
    icon: 'clipboard-list-outline',
    activeIcon: 'clipboard-check',
    component: ChoresScreen,
  },
  {
    name: 'Goals',
    label: 'Goals',
    icon: 'piggy-bank-outline',
    activeIcon: 'piggy-bank',
    component: GoalsScreen,
  },
  {
    name: 'Profile',
    label: 'Profile',
    icon: 'account-circle-outline',
    activeIcon: 'account-circle',
    component: ProfileScreen,
  },
];

export function MainTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60 + insets.bottom,
          paddingBottom: Math.max(6, insets.bottom),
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
      {tabs.map(({ name, label, icon, activeIcon, component }) => (
        <Tab.Screen
          key={name}
          name={name}
          component={component}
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
        />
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
