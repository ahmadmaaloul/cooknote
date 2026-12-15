import catalog from '../assets/data/recipes.json';
import {
  selectPurchasedCount,
  selectShoppingItems,
  selectTotalCount,
  useShoppingStore,
} from '@/store/useShoppingStore';
import type { Recipe } from '@/types';
import { isRecipeArray } from '@/utils/guards';
import { groupByRecipe, mergeIdenticalItems } from '@/utils/shopping';

if (!isRecipeArray(catalog)) {
  throw new Error('Catalogue invalide');
}
const recipes: Recipe[] = catalog;
const pates = recipes.find(recipe => recipe.id === 'r-001') as Recipe;
const chili = recipes.find(recipe => recipe.id === 'r-012') as Recipe;

const USER = 'u-test';
const OTHER = 'u-other';
const items = () => selectShoppingItems(USER)(useShoppingStore.getState());

describe('useShoppingStore', () => {
  beforeEach(() => {
    useShoppingStore.setState({ byUser: {} });
  });

  it('ajoute les ingrédients recalculés pour le nombre de personnes', () => {
    useShoppingStore.getState().addFromRecipe(USER, pates, 4);
    const pasta = items().find(item => item.name === 'Pâtes');
    expect(pasta?.quantity).toBe(400);
    expect(items()).toHaveLength(pates.ingredients.length);
  });

  it('fusionne les ingrédients identiques quand on ajoute deux fois la même recette', () => {
    useShoppingStore.getState().addFromRecipe(USER, pates, 2);
    useShoppingStore.getState().addFromRecipe(USER, pates, 2);
    expect(items()).toHaveLength(pates.ingredients.length);
    expect(items().find(item => item.name === 'Pâtes')?.quantity).toBe(400);
  });

  it('calcule le compteur « x / y articles achetés » par sélecteurs', () => {
    useShoppingStore.getState().addFromRecipe(USER, pates, 2);
    const [first, second] = items();
    useShoppingStore.getState().toggleItem(USER, first?.id ?? '');
    useShoppingStore.getState().toggleItem(USER, second?.id ?? '');
    const state = useShoppingStore.getState();
    expect(selectPurchasedCount(USER)(state)).toBe(2);
    expect(selectTotalCount(USER)(state)).toBe(pates.ingredients.length);
  });

  it('supprime les articles cochés puis vide la liste', () => {
    useShoppingStore.getState().addFromRecipe(USER, pates, 2);
    useShoppingStore.getState().toggleItem(USER, items()[0]?.id ?? '');
    useShoppingStore.getState().removeChecked(USER);
    expect(items()).toHaveLength(pates.ingredients.length - 1);
    useShoppingStore.getState().clearAll(USER);
    expect(items()).toHaveLength(0);
  });

  it('sépare les données de deux utilisateurs', () => {
    useShoppingStore.getState().addFromRecipe(USER, pates, 2);
    expect(
      selectShoppingItems(OTHER)(useShoppingStore.getState()),
    ).toHaveLength(0);
  });

  it('regroupe par recette et fusionne les ingrédients communs (bonus)', () => {
    useShoppingStore.getState().addFromRecipe(USER, pates, 2);
    useShoppingStore.getState().addFromRecipe(USER, chili, 4);
    expect(groupByRecipe(items()).map(section => section.title)).toEqual([
      pates.title,
      chili.title,
    ]);
    const oignon = mergeIdenticalItems(items()).find(
      item => item.name === 'Oignon',
    );
    expect(oignon?.quantity).toBe(2);
    expect(oignon?.recipeTitles).toHaveLength(2);
  });
});
