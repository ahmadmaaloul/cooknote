import catalog from '../assets/data/recipes.json';
import { isRecipe, isRecipeArray } from '@/utils/guards';

describe('isRecipe', () => {
  const valid = {
    id: 'r-999',
    title: 'Test',
    category: 'plat',
    difficulty: 'facile',
    durationMin: 10,
    servings: 2,
    image: 'x.jpg',
    ingredients: [{ name: 'Eau', quantity: 1, unit: 'l' }],
    steps: ['Faire bouillir.'],
  };

  it('accepte une recette bien formée', () => {
    expect(isRecipe(valid)).toBe(true);
  });

  it('refuse une catégorie ou une difficulté inconnue', () => {
    expect(isRecipe({ ...valid, category: 'boisson' })).toBe(false);
    expect(isRecipe({ ...valid, difficulty: 'expert' })).toBe(false);
  });

  it('refuse les valeurs qui ne sont pas des recettes', () => {
    expect(isRecipe(null)).toBe(false);
    expect(isRecipe([])).toBe(false);
    expect(isRecipe({ ...valid, ingredients: [] })).toBe(false);
    expect(
      isRecipe({
        ...valid,
        ingredients: [{ name: 'Eau', quantity: -1, unit: 'l' }],
      }),
    ).toBe(false);
  });

  it('valide tout le catalogue embarqué (≥ 20 recettes, 5 catégories)', () => {
    expect(isRecipeArray(catalog)).toBe(true);
    expect(catalog.length).toBeGreaterThanOrEqual(20);
    expect(new Set(catalog.map(recipe => recipe.category)).size).toBe(5);
  });
});
