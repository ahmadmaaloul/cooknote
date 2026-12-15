import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AppText } from '@/components/atoms';
import { useTheme } from '@/theme';
import {
  DiscoverNavigator,
  JournalNavigator,
  MyRecipesNavigator,
  ShoppingNavigator,
} from './stacks';
import type { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

const TAB_ICONS: Record<keyof AppTabsParamList, string> = {
  DiscoverTab: '🧭',
  MyRecipesTab: '📖',
  ShoppingTab: '🛒',
  JournalTab: '📸',
};

const tabIcon = (route: keyof AppTabsParamList) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return (
      <AppText style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>
        {TAB_ICONS[route]}
      </AppText>
    );
  };

/** Partie privée : 4 onglets, chacun contenant son propre Stack. */
export function AppTabs() {
  const { theme } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        tabBarIcon: tabIcon(route.name),
        tabBarHideOnKeyboard: true,
      })}
    >
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverNavigator}
        options={{ title: 'Découvrir' }}
      />
      <Tab.Screen
        name="MyRecipesTab"
        component={MyRecipesNavigator}
        options={{ title: 'Mes recettes' }}
      />
      <Tab.Screen
        name="ShoppingTab"
        component={ShoppingNavigator}
        options={{ title: 'Courses' }}
      />
      <Tab.Screen
        name="JournalTab"
        component={JournalNavigator}
        options={{ title: 'Carnet' }}
      />
    </Tab.Navigator>
  );
}
