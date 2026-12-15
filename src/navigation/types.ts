import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Category } from '@/types';

/* ---------- Flux public ---------- */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

/* ---------- Stacks des onglets ---------- */
export type DiscoverStackParamList = {
  Discover: undefined;
  Category: { category: Category };
  RecipeDetail: { recipeId: string };
};

export type MyRecipesStackParamList = {
  MyRecipes: undefined;
  RecipeForm: { recipeId?: string } | undefined;
  RecipeDetail: { recipeId: string };
};

export type ShoppingStackParamList = {
  ShoppingList: undefined;
};

export type JournalStackParamList = {
  Journal: undefined;
  JournalNewEntry: { recipeId?: string } | undefined;
  JournalEntryDetail: { entryId: string };
};

export type AppTabsParamList = {
  DiscoverTab: NavigatorScreenParams<DiscoverStackParamList>;
  MyRecipesTab: NavigatorScreenParams<MyRecipesStackParamList>;
  ShoppingTab: NavigatorScreenParams<ShoppingStackParamList>;
  JournalTab: NavigatorScreenParams<JournalStackParamList>;
};

/* ---------- Racine ---------- */
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<AppTabsParamList>;
  Profile: undefined;
  /** Écran de scan QR ouvert en modale. */
  ScanQr: undefined;
  /** Partage d'une recette par QR code (bonus), en modale. */
  ShareRecipe: { recipeId: string };
};

/* ---------- Props typées des écrans ---------- */
export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

type TabScreenProps<T extends keyof AppTabsParamList> = CompositeScreenProps<
  BottomTabScreenProps<AppTabsParamList, T>,
  RootScreenProps<keyof RootStackParamList>
>;

export type DiscoverScreenProps<T extends keyof DiscoverStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<DiscoverStackParamList, T>,
  TabScreenProps<'DiscoverTab'>
>;

export type MyRecipesScreenProps<T extends keyof MyRecipesStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<MyRecipesStackParamList, T>,
  TabScreenProps<'MyRecipesTab'>
>;

export type ShoppingScreenProps<T extends keyof ShoppingStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<ShoppingStackParamList, T>,
  TabScreenProps<'ShoppingTab'>
>;

export type JournalScreenProps<T extends keyof JournalStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<JournalStackParamList, T>,
  TabScreenProps<'JournalTab'>
>;

/** L'écran Détail recette est partagé par les stacks Découvrir et Mes recettes. */
export type RecipeDetailScreenProps = DiscoverScreenProps<'RecipeDetail'> | MyRecipesScreenProps<'RecipeDetail'>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
