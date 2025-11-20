/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
    // Utilise ts-jest pour comprendre le TypeScript
    preset: 'ts-jest',

    // Environnement Node.js (car c'est du backend, pas du navigateur)
    testEnvironment: 'node',

    // Indique où trouver les tests (dans le dossier "tests")
    testMatch: ['**/tests/**/*.test.ts'],

    // Force l'arrêt après les tests (indispensable avec Prisma/Express)
    forceExit: true,

    // Affiche les détails (vert/rouge) dans le terminal
    verbose: true,
}; 