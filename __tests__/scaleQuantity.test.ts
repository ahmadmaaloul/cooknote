import {
  formatQuantity,
  scaleIngredients,
  scaleQuantity,
} from '@/utils/scaleQuantity';

describe('scaleQuantity', () => {
  it('multiplie proportionnellement au nombre de personnes', () => {
    expect(scaleQuantity(200, 2, 4)).toBe(400);
    expect(scaleQuantity(200, 2, 3)).toBe(300);
  });

  it('divise quand on réduit le nombre de personnes', () => {
    expect(scaleQuantity(6, 4, 1)).toBe(1.5);
  });

  it('arrondit au centième', () => {
    expect(scaleQuantity(1, 3, 1)).toBe(0.33);
    expect(scaleQuantity(100, 3, 2)).toBe(66.67);
  });

  it('renvoie la quantité intacte pour des portions invalides', () => {
    expect(scaleQuantity(200, 0, 4)).toBe(200);
    expect(scaleQuantity(200, 2, -1)).toBe(200);
    expect(scaleQuantity(200, Number.NaN, 2)).toBe(200);
  });

  it("ne modifie pas la liste d'ingrédients d'origine", () => {
    const ingredients = [{ name: 'Pâtes', quantity: 200, unit: 'g' }];
    const scaled = scaleIngredients(ingredients, 2, 1);
    expect(scaled[0]?.quantity).toBe(100);
    expect(ingredients[0]?.quantity).toBe(200);
  });

  it('formate les quantités à la française', () => {
    expect(formatQuantity(1.5)).toMatch(/1,5/);
    expect(formatQuantity(200)).toBe('200');
  });
});
