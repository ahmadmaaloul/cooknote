/* Mocks des modules natifs utilisés indirectement par la logique testée. */
jest.mock('react-native-quick-crypto', () => {
  const crypto = require('crypto');
  return {
    __esModule: true,
    default: {
      randomBytes: size => crypto.randomBytes(size),
      pbkdf2Sync: (password, salt, iterations, keylen) =>
        crypto.pbkdf2Sync(password, salt, iterations, keylen, 'sha256'),
    },
  };
});

jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  CachesDirectoryPath: '/cache',
  exists: jest.fn(async () => true),
  mkdir: jest.fn(async () => undefined),
  copyFile: jest.fn(async () => undefined),
  unlink: jest.fn(async () => undefined),
  readFile: jest.fn(async () => '[]'),
  writeFile: jest.fn(async () => undefined),
}));

// MMKV fournit son propre mock en environnement Jest ; seul le module Nitro natif doit être neutralisé.
jest.mock('react-native-nitro-modules', () => ({
  NitroModules: {
    createHybridObject: jest.fn(),
    hasHybridObject: jest.fn(() => false),
  },
}));
