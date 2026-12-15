import { buildRecipeQrValue, parseRecipeQrValue } from '@/utils/qrCode';

describe('QR codes CookNote', () => {
  it('construit et relit un identifiant', () => {
    expect(buildRecipeQrValue('r-001')).toBe('cooknote://recipe/r-001');
    expect(parseRecipeQrValue('cooknote://recipe/r-001')).toBe('r-001');
  });

  it('refuse un QR code étranger', () => {
    expect(parseRecipeQrValue('https://exemple.fr')).toBeNull();
    expect(parseRecipeQrValue('cooknote://recipe/')).toBeNull();
  });
});
