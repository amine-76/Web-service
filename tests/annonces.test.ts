import { updateAnnonce } from '../src/services/serviceAnnonces';
import prisma from '../src/client';

jest.mock('../src/client', () => ({
    __esModule: true,
    default: {
        annonce: {
            findUnique: jest.fn(),
            update: jest.fn(),
        },
    }
}));

describe('Service Annonces - Unit Tests', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    // TEST RÈGLE MÉTIER
    it('DOIT empêcher un utilisateur de modifier l\'annonce d\'un autre', async () => {
        // Arrangement
        const annonceId = 1;
        const userMalveillant = { userId: 999, role: 'CLIENT' };

        // Simulation : L'annonce appartient à l'ID 10 (donc pas 999)
        (prisma.annonce.findUnique as jest.Mock).mockResolvedValue({
            id: annonceId,
            authorId: 10,
            titre: 'Original'
        });

        // Action & Assertion
        await expect(updateAnnonce(annonceId, { titre: 'Hacked' }, userMalveillant))
            .rejects
            .toThrow('Accès interdit');

        // Vérification ultime : Prisma update n'a jamais été appelé
        expect(prisma.annonce.update).not.toHaveBeenCalled();
    });

    it('DOIT autoriser le propriétaire à modifier son annonce', async () => {
        const annonceId = 1;
        const proprietaire = { userId: 10, role: 'CLIENT' };

        (prisma.annonce.findUnique as jest.Mock).mockResolvedValue({
            id: annonceId,
            authorId: 10, // C'est bien lui
            titre: 'Original'
        });

        (prisma.annonce.update as jest.Mock).mockResolvedValue({ id: 1, titre: 'Nouveau' });

        await updateAnnonce(annonceId, { titre: 'Nouveau' }, proprietaire);

        expect(prisma.annonce.update).toHaveBeenCalled();
    });

    it('DOIT autoriser un ADMIN à modifier n\'importe quelle annonce', async () => {
        const annonceId = 1;
        const admin = { userId: 50, role: 'ADMIN' };

        (prisma.annonce.findUnique as jest.Mock).mockResolvedValue({
            id: annonceId,
            authorId: 10, // Ce n'est pas lui, mais il est ADMIN
        });

        await updateAnnonce(annonceId, { titre: 'Admin Edit' }, admin);

        expect(prisma.annonce.update).toHaveBeenCalled();
    });
});