import QuickCrypto from 'react-native-quick-crypto';

/** Paramètres PBKDF2 : coût volontairement modéré pour rester fluide sur mobile. */
const ITERATIONS = 10_000;
const KEY_LENGTH = 32;
const DIGEST = 'SHA-256';

/** Génère un sel aléatoire (16 octets, hex). */
export const generateSalt = (): string =>
  QuickCrypto.randomBytes(16).toString('hex');

/**
 * Hash du mot de passe avec PBKDF2-SHA256 (react-native-quick-crypto).
 * Seuls le hash et le sel sont stockés dans MMKV, jamais le mot de passe en clair.
 */
export const hashPassword = (password: string, salt: string): string =>
  QuickCrypto.pbkdf2Sync(
    password,
    salt,
    ITERATIONS,
    KEY_LENGTH,
    DIGEST,
  ).toString('hex');

/** Comparaison en temps constant pour ne pas révéler d'information par le temps de réponse. */
/* eslint-disable no-bitwise -- comparaison en temps constant */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) {
    diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return diff === 0;
}
/* eslint-enable no-bitwise */

export const verifyPassword = (
  password: string,
  salt: string,
  expectedHash: string,
): boolean => safeEqual(hashPassword(password, salt), expectedHash);
