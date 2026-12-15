import {
  recipeRepository,
  RecipeNotFoundError,
  SimulatedNetworkError,
} from '@/repositories';

jest.setTimeout(15000);

describe('recipeRepository', () => {
  afterEach(() => recipeRepository.setSimulateErrors(false));

  it('renvoie des Promises avec le catalogue validé', async () => {
    const all = await recipeRepository.getAll();
    expect(all.length).toBeGreaterThanOrEqual(20);
  });

  it('lève RecipeNotFoundError pour un identifiant inconnu', async () => {
    await expect(recipeRepository.getById('r-inconnue')).rejects.toBeInstanceOf(
      RecipeNotFoundError,
    );
  });

  it('cherche dans les titres et les ingrédients, avec filtres', async () => {
    const byIngredient = await recipeRepository.search('thon');
    expect(byIngredient.map(recipe => recipe.id)).toContain('r-001');
    const quick = await recipeRepository.search('', { maxDurationMin: 10 });
    expect(quick.every(recipe => recipe.durationMin <= 10)).toBe(true);
  });

  it('fait échouer une requête sur 3 en mode « Simuler des erreurs »', async () => {
    recipeRepository.setSimulateErrors(true);
    const results = await Promise.allSettled([
      recipeRepository.getRandom(),
      recipeRepository.getRandom(),
      recipeRepository.getRandom(),
    ]);
    const failures = results.filter(result => result.status === 'rejected');
    expect(failures).toHaveLength(1);
    expect((failures[0] as PromiseRejectedResult).reason).toBeInstanceOf(
      SimulatedNetworkError,
    );
  });
});
