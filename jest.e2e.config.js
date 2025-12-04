/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  // Cherche UNIQUEMENT les tests dans le dossier e2e
  testMatch: ['**/__tests__/e2e/**/*.test.ts'],
  verbose: true,
  forceExit: true,
  testTimeout: 30000,
};