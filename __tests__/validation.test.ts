import UserService from '../src/services/users.service';
import * as AnnonceService from '../src/services/annonces.service';
import prisma from '../src/client';

jest.mock('../src/client', () => ({
    __esModule: true,
    default: {
        user: { findUnique: jest.fn(), create: jest.fn() },
        annonce: { create: jest.fn(), findUnique: jest.fn() }
    }
}));

describe('Validation des données', () => {
    afterEach(() => jest.clearAllMocks());

    describe('Validation User', () => {
        it('Email invalide (pas de @)', async () => {
            await expect(UserService.createUser({
                email: 'invalidemail',
                name: 'Test',
                password: 'password123'
            })).rejects.toThrow('INVALID_EMAIL');
        });

        it('Email vide', async () => {
            await expect(UserService.createUser({
                email: '',
                name: 'Test',
                password: 'password123'
            })).rejects.toThrow('INVALID_EMAIL');
        });

        it('Nom vide', async () => {
            await expect(UserService.createUser({
                email: 'test@test.com',
                name: '',
                password: 'password123'
            })).rejects.toThrow('INVALID_NAME');
        });

        it('Mot de passe trop court (< 6 caractères)', async () => {
            await expect(UserService.createUser({
                email: 'test@test.com',
                name: 'Test',
                password: '12345'
            })).rejects.toThrow('INVALID_PASSWORD');
        });

        it('Mot de passe vide', async () => {
            await expect(UserService.createUser({
                email: 'test@test.com',
                name: 'Test',
                password: ''
            })).rejects.toThrow('INVALID_PASSWORD');
        });

        it('Données valides - Aucune erreur', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
            (prisma.user.create as jest.Mock).mockResolvedValue({
                id: 1,
                email: 'valid@test.com',
                name: 'Valid User',
                password: 'hashed',
                role: 'CLIENT'
            });

            const user = await UserService.createUser({
                email: 'valid@test.com',
                name: 'Valid User',
                password: 'password123'
            });

            expect(user.email).toBe('valid@test.com');
            expect(user).not.toHaveProperty('password'); // Password ne doit pas être retourné
        });
    });

    describe('Validation Annonce', () => {
        beforeEach(() => {
            // Mock par défaut pour les annonces
            (prisma.annonce.create as jest.Mock).mockResolvedValue({
                id: 1,
                titre: 'Test',
                description: 'Desc',
                prix: 1000,
                type: 'VENTE',
                dateDispo: new Date('2025-01-01'),
                authorId: 1
            });
        });

        it('Conversion prix string → number', async () => {
            const input = {
                titre: 'Maison',
                description: 'Belle maison',
                prix: '250000', // String
                type: 'VENTE' as const,
                dateDispo: '2025-06-01'
            };

            await AnnonceService.createAnnonce(1, input);

            expect(prisma.annonce.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({
                        prix: 250000 // Doit être converti en number
                    })
                })
            );
        });

        it('Conversion date string → Date', async () => {
            const input = {
                titre: 'Appartement',
                description: 'Bel appart',
                prix: 150000,
                type: 'LOCATION' as const,
                dateDispo: '2025-12-01' // String
            };

            await AnnonceService.createAnnonce(1, input);

            expect(prisma.annonce.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({
                        dateDispo: expect.any(Date) // Doit être une Date
                    })
                })
            );
        });

        it('Type VENTE accepté', async () => {
            const input = {
                titre: 'Villa',
                description: 'Grande villa',
                prix: 500000,
                type: 'VENTE' as const,
                dateDispo: '2025-01-01'
            };

            await expect(AnnonceService.createAnnonce(1, input)).resolves.toBeDefined();
        });

        it('Type LOCATION accepté', async () => {
            const input = {
                titre: 'Studio',
                description: 'Petit studio',
                prix: 800,
                type: 'LOCATION' as const,
                dateDispo: '2025-01-01'
            };

            await expect(AnnonceService.createAnnonce(1, input)).resolves.toBeDefined();
        });
    });
});
