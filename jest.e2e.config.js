/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    testMatch: ['**/e2e/**/*.e2e.ts'],

    // On laisse 30 secondes max par test
    testTimeout: 30000,

    // Force Jest to exit so Prisma/Express don't keep process open
    forceExit: true,

    verbose: true,
};
