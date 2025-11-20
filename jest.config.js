/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    testMatch: ['**/tests/*.test.ts'],

    // On laisse 30 secondes max par test
    testTimeout: 30000,

    // === CORRECTION ICI ===
    // Il faut absolument décommenter cette ligne !
    // Cela oblige Jest à fermer les processus ouverts (Prisma, Express) à la fin.
    forceExit: true,

    verbose: true,
};