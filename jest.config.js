/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  // Cherche tous les fichiers .test.ts
  testMatch: ['**/__tests__/**/*.test.ts'],
  // MAIS ignore ceux qui sont dans le dossier e2e (pour ne pas les lancer en double)
  testPathIgnorePatterns: ['/e2e/'], 
  verbose: true,
  forceExit: true,
};