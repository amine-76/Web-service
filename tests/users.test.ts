import { createUser } from '../src/services/serviceUsers';
import prisma from '../src/client';
import bcrypt from 'bcrypt';

// On mock Prisma ET Bcrypt pour isoler le test
jest.mock('../src/client', () => ({
    __esModule: true,
    default: {
        user: {
            findUnique: jest.fn(),
            create: jest.fn(),
        },
    }
}));

jest.mock('bcrypt', () => ({
    hash: jest.fn(),
}));

describe('Service Users - Unit Tests', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    // TEST DE VALIDATION
    it('devrait rejeter un email invalide', async () => {
        await expect(createUser({ email: 'pas-d-arobase', password: '123', name: 'Test' }))
            .rejects
            .toThrow('Email invalide');
    });

    it('devrait rejeter un mot de passe trop court', async () => {
        await expect(createUser({ email: 'test@test.com', password: '123', name: 'Test' }))
            .rejects
            .toThrow('Le mot de passe doit faire au moins 6 caractères');
    });

    it('devrait rejeter si l\'email existe déjà', async () => {
        // On simule que Prisma trouve un utilisateur
        (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1, email: 'exist@test.com' });

        await expect(createUser({ email: 'exist@test.com', password: 'password123', name: 'Test' }))
            .rejects
            .toThrow('Email déjà utilisé');
    });

    // CAS PASSANT (Happy Path)
    it('devrait créer un utilisateur si tout est bon', async () => {
        // Setup des mocks pour que ça marche
        (prisma.user.findUnique as jest.Mock).mockResolvedValue(null); // Email libre
        (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_pwd');   // Hash ok
        (prisma.user.create as jest.Mock).mockResolvedValue({         // Création ok
            id: 1,
            email: 'new@test.com',
            password: 'hashed_pwd',
            role: 'CLIENT'
        });

        const result = await createUser({ email: 'new@test.com', password: 'password123', name: 'New User' });

        expect(result).toHaveProperty('id', 1);
        expect(result).not.toHaveProperty('password'); // Vérifie qu'on ne renvoie pas le MDP
        expect(prisma.user.create).toHaveBeenCalled();
    });
});