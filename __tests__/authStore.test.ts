import {
  INVALID_CREDENTIALS,
  EMAIL_ALREADY_USED,
  selectIsAuthenticated,
  useAuthStore,
} from '@/store/useAuthStore';

const input = {
  name: 'Ahmed',
  email: 'Ahmed@Exemple.fr',
  password: 'motdepasse',
  confirmPassword: 'motdepasse',
};

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accounts: [],
      session: null,
      status: 'idle',
      error: null,
      fieldErrors: {},
    });
  });

  it('inscrit un utilisateur sans stocker le mot de passe en clair', async () => {
    await expect(useAuthStore.getState().register(input)).resolves.toBe(true);
    const [account] = useAuthStore.getState().accounts;
    expect(account?.email).toBe('ahmed@exemple.fr');
    expect(JSON.stringify(account)).not.toContain('motdepasse');
    expect(account?.passwordHash).toMatch(/^[0-9a-f]{64}$/);
    expect(selectIsAuthenticated(useAuthStore.getState())).toBe(true);
  });

  it('refuse un email déjà utilisé', async () => {
    await useAuthStore.getState().register(input);
    useAuthStore.getState().logout();
    await expect(useAuthStore.getState().register(input)).resolves.toBe(false);
    expect(useAuthStore.getState().fieldErrors.email).toBe(EMAIL_ALREADY_USED);
  });

  it('connecte avec les bons identifiants et renvoie un message générique sinon', async () => {
    await useAuthStore.getState().register(input);
    useAuthStore.getState().logout();
    await expect(
      useAuthStore
        .getState()
        .login({ email: input.email, password: 'mauvais-mdp' }),
    ).resolves.toBe(false);
    expect(useAuthStore.getState().error).toBe(INVALID_CREDENTIALS);
    await expect(
      useAuthStore
        .getState()
        .login({ email: 'inconnu@exemple.fr', password: 'motdepasse' }),
    ).resolves.toBe(false);
    expect(useAuthStore.getState().error).toBe(INVALID_CREDENTIALS);
    await expect(
      useAuthStore
        .getState()
        .login({ email: input.email, password: input.password }),
    ).resolves.toBe(true);
    expect(useAuthStore.getState().status).toBe('success');
  });
});
