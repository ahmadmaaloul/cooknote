import {
  validateEmail,
  validatePassword,
  validateRecipeForm,
  validateRegister,
  type RecipeFormDraft,
} from '@/utils/validators';

describe('validateRegister', () => {
  it('accepte un formulaire valide', () => {
    expect(
      validateRegister({
        name: 'Ahmed',
        email: 'ahmed@exemple.fr',
        password: 'motdepasse',
        confirmPassword: 'motdepasse',
      }),
    ).toEqual({});
  });

  it('signale chaque champ invalide séparément', () => {
    const errors = validateRegister({
      name: 'A',
      email: 'pas-un-email',
      password: 'court',
      confirmPassword: 'autre',
    });
    expect(Object.keys(errors).sort()).toEqual([
      'confirmPassword',
      'email',
      'name',
      'password',
    ]);
  });

  it('exige au moins 8 caractères pour le mot de passe', () => {
    expect(validatePassword('1234567')).toBeDefined();
    expect(validatePassword('12345678')).toBeUndefined();
  });

  it("vérifie le format de l'email", () => {
    expect(validateEmail('')).toBeDefined();
    expect(validateEmail('a@b')).toBeDefined();
    expect(validateEmail('etudiant@univ.fr')).toBeUndefined();
  });
});

const validDraft = (): RecipeFormDraft => ({
  title: 'Soupe de légumes',
  category: 'entree',
  difficulty: 'facile',
  durationMin: '30',
  servings: '4',
  image: '',
  ingredients: [{ key: 'a', name: 'Carotte', quantity: '2', unit: 'pièce' }],
  steps: [{ key: 's', text: 'Éplucher et cuire.' }],
});

describe('validateRecipeForm', () => {
  it('renvoie des valeurs Omit<Recipe, "id"> pour un brouillon valide', () => {
    const { errors, values } = validateRecipeForm(validDraft());
    expect(errors).toEqual({});
    expect(values).toMatchObject({
      title: 'Soupe de légumes',
      durationMin: 30,
      servings: 4,
    });
    expect(values?.ingredients[0]).toEqual({
      name: 'Carotte',
      quantity: 2,
      unit: 'pièce',
    });
    expect(values).not.toHaveProperty('id');
  });

  it('exige au moins un ingrédient et une étape', () => {
    const draft = {
      ...validDraft(),
      ingredients: [{ key: 'a', name: '', quantity: '', unit: '' }],
      steps: [{ key: 's', text: '  ' }],
    };
    const { errors, values } = validateRecipeForm(draft);
    expect(values).toBeNull();
    expect(errors.ingredients).toBeDefined();
    expect(errors.steps).toBeDefined();
  });

  it('refuse les quantités non numériques ou ≤ 0', () => {
    const draft = {
      ...validDraft(),
      ingredients: [
        { key: 'a', name: 'Sel', quantity: 'beaucoup', unit: 'g' },
        { key: 'b', name: 'Sucre', quantity: '0', unit: 'g' },
        { key: 'c', name: 'Lait', quantity: '0,5', unit: 'l' },
      ],
    };
    const { errors } = validateRecipeForm(draft);
    expect(Object.keys(errors.ingredientRows ?? {})).toEqual(['a', 'b']);
  });
});
