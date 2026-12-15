export interface User {
  id: string;
  name: string;
  email: string;
  /** Hash PBKDF2-SHA256 du mot de passe (hex). Le mot de passe n'est jamais stocké en clair. */
  passwordHash: string;
  /** Sel aléatoire propre à chaque compte (hex). */
  salt: string;
  createdAt: string;
}

/** Données publiques d'un utilisateur (sans les secrets). */
export type PublicUser = Omit<User, 'passwordHash' | 'salt'>;

export interface Session {
  userId: string;
  startedAt: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export type LoginInput = Pick<RegisterInput, 'email' | 'password'>;
