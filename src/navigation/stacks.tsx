import React from 'react';
import {
  createNativeStackNavigator,
  type NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import { CategoryScreen, DiscoverScreen } from '@/screens/discover';
import {
  JournalEntryDetailScreen,
  JournalNewEntryScreen,
  JournalScreen,
} from '@/screens/journal';
import { MyRecipesScreen, RecipeFormScreen } from '@/screens/myRecipes';
import { RecipeDetailScreen } from '@/screens/recipe';
import { ShoppingListScreen } from '@/screens/shopping';
import { HeaderProfileButton } from './HeaderProfileButton';
import type {
  DiscoverStackParamList,
  JournalStackParamList,
  MyRecipesStackParamList,
  ShoppingStackParamList,
} from './types';

const rootScreenOptions: NativeStackNavigationOptions = {
  headerRight: () => <HeaderProfileButton />,
  headerLargeTitle: false,
};

const DiscoverStack = createNativeStackNavigator<DiscoverStackParamList>();
export function DiscoverNavigator() {
  return (
    <DiscoverStack.Navigator>
      <DiscoverStack.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ ...rootScreenOptions, title: 'Découvrir' }}
      />
      <DiscoverStack.Screen
        name="Category"
        component={CategoryScreen}
        options={{ title: 'Catégorie' }}
      />
      <DiscoverStack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ title: 'Recette' }}
      />
    </DiscoverStack.Navigator>
  );
}

const MyRecipesStack = createNativeStackNavigator<MyRecipesStackParamList>();
export function MyRecipesNavigator() {
  return (
    <MyRecipesStack.Navigator>
      <MyRecipesStack.Screen
        name="MyRecipes"
        component={MyRecipesScreen}
        options={{ ...rootScreenOptions, title: 'Mes recettes' }}
      />
      <MyRecipesStack.Screen
        name="RecipeForm"
        component={RecipeFormScreen}
        options={{ title: 'Nouvelle recette' }}
      />
      <MyRecipesStack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ title: 'Recette' }}
      />
    </MyRecipesStack.Navigator>
  );
}

const ShoppingStack = createNativeStackNavigator<ShoppingStackParamList>();
export function ShoppingNavigator() {
  return (
    <ShoppingStack.Navigator>
      <ShoppingStack.Screen
        name="ShoppingList"
        component={ShoppingListScreen}
        options={{ ...rootScreenOptions, title: 'Courses' }}
      />
    </ShoppingStack.Navigator>
  );
}

const JournalStack = createNativeStackNavigator<JournalStackParamList>();
export function JournalNavigator() {
  return (
    <JournalStack.Navigator>
      <JournalStack.Screen
        name="Journal"
        component={JournalScreen}
        options={{ ...rootScreenOptions, title: 'Carnet' }}
      />
      <JournalStack.Screen
        name="JournalNewEntry"
        component={JournalNewEntryScreen}
        options={{ title: 'Nouvelle entrée' }}
      />
      <JournalStack.Screen
        name="JournalEntryDetail"
        component={JournalEntryDetailScreen}
        options={{ title: 'Plat réalisé' }}
      />
    </JournalStack.Navigator>
  );
}
