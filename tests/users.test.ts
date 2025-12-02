import * as UserService from '../src/services/users.service';
import prisma from '../src/client';
import bcrypt from 'bcrypt';

// === 1. MOCKER PRISMA ===
jest.mock('../src/client', () => ({
    __esModule: true,
    default: {
        user: {
            findMany: jest.fn(),
            count: jest.fn(),
            findUnique: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        }
    }
}));

// === 2. MOCKER BCRYPT ===
jest.mock('bcrypt', () => ({
    hash: jest.fn(),
    compare: jest.fn()
}));

describe('👤 Service : Users', () => {

    afterEach(() => {
        jest.clearAllMocks();
    });

    // ---------------------------------------------------------
    // 1. TEST CRÉATION (Validation & Métier)
    // ---------------------------------------------------------
    describe('createUser', () => {

        const validData = {
            email: "test@test.com",
            name: "Test User",
            password: "password123",
            role: "CLIENT" as const
        };

        // CORRECTION ICI : On attend "INVALID_EMAIL" et non "Email invalide"
        it('❌ Doit rejeter un email invalide', async () => {
            await expect(UserService.createUser({ ...validData, email: "bad-email" }))
                .rejects.toThrow("INVALID_EMAIL");
        });

        // CORRECTION ICI : On attend "INVALID_PASSWORD"
        it('❌ Doit rejeter un mot de passe trop court', async () => {
            await expect(UserService.createUser({ ...validData, password: "123" }))
                .rejects.toThrow("INVALID_PASSWORD");
        });

        // CORRECTION ICI : On attend "EMAIL_ALREADY_EXISTS"
        it('❌ Doit rejeter si l\'email existe déjà (Règle Métier)', async () => {
            // GIVEN : Prisma trouve déjà un utilisateur
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1, email: "test@test.com" });

            // WHEN / THEN
            await expect(UserService.createUser(validData))
                .rejects.toThrow("EMAIL_ALREADY_EXISTS");
        });

        it('✅ Doit hacher le mot de passe et créer l\'utilisateur', async () => {
            // GIVEN
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null); // Email libre
            (bcrypt.hash as jest.Mock).mockResolvedValue("hashed_secret"); // Simulation hachage
            (prisma.user.create as jest.Mock).mockResolvedValue({ id: 1, ...validData, password: "hashed_secret" });

            // WHEN
            const result = await UserService.createUser(validData);

            // THEN
            // 1. Vérifier que le hachage a été appelé
            expect(bcrypt.hash).toHaveBeenCalledWith("password123", 10);

            // 2. Vérifier que Prisma a reçu le mot de passe HACHÉ
            expect(prisma.user.create).toHaveBeenCalledWith(expect.objectContaining({
                data: expect.objectContaining({
                    password: "hashed_secret"
                })
            }));

            // 3. Vérifier que le mot de passe n'est pas renvoyé dans l'objet final
            expect(result).not.toHaveProperty('password');
        });
    });

    // ---------------------------------------------------------
    // 2. TEST MISE À JOUR (Logique conditionnelle)
    // ---------------------------------------------------------
    describe('updateUser', () => {

        it('❌ Doit lancer NOT_FOUND si l\'utilisateur n\'existe pas', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(UserService.updateUser(999, { name: "New Name" }))
                .rejects.toThrow("NOT_FOUND");
        });

        it('✅ Doit hacher le mot de passe SI il est modifié', async () => {
            // GIVEN
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1, name: "Old" });
            (bcrypt.hash as jest.Mock).mockResolvedValue("new_hashed_pass");
            (prisma.user.update as jest.Mock).mockResolvedValue({ id: 1, name: "Old", password: "new_hashed_pass" });

            // WHEN
            await UserService.updateUser(1, { password: "newpassword" });

            // THEN
            expect(bcrypt.hash).toHaveBeenCalled(); // Hachage activé
            expect(prisma.user.update).toHaveBeenCalledWith(expect.objectContaining({
                data: expect.objectContaining({ password: "new_hashed_pass" })
            }));
        });

        it('✅ Ne doit PAS hacher si on modifie juste le nom', async () => {
            // GIVEN
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
            (prisma.user.update as jest.Mock).mockResolvedValue({ id: 1, name: "New Name" });

            // WHEN
            await UserService.updateUser(1, { name: "New Name" });

            // THEN
            expect(bcrypt.hash).not.toHaveBeenCalled(); // Pas de hachage inutile
        });
    });

    // ---------------------------------------------------------
    // 3. TEST LECTURE & SUPPRESSION
    // ---------------------------------------------------------
    describe('Get & Delete', () => {

        it('getAllUsers : Doit retourner la liste sans les mots de passe', async () => {
            (prisma.user.findMany as jest.Mock).mockResolvedValue([]);
            (prisma.user.count as jest.Mock).mockResolvedValue(0);

            await UserService.getAllUsers(1, 10);

            // Vérifie qu'on utilise bien "select" pour exclure le password au niveau BDD
            expect(prisma.user.findMany).toHaveBeenCalledWith(expect.objectContaining({
                select: expect.not.objectContaining({ password: true })
            }));
        });

        it('deleteUser : Doit lancer NOT_FOUND si user inexistant', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(UserService.deleteUser(999)).rejects.toThrow("NOT_FOUND");
        });
    });

});