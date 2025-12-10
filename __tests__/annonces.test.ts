import * as AnnonceService from '../src/services/annonces.service';
import prisma from '../src/client';

// On mock Prisma pour ne pas toucher à la vraie BDD
jest.mock('../src/client', () => ({
    __esModule: true,
    default: {
        annonce: {
            findMany: jest.fn(),
            count: jest.fn(),
            findUnique: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        }
    }
}));

describe('🏗️ Service : Annonces (Logique Pure)', () => {

    afterEach(() => {
        jest.clearAllMocks();
    });

    // 1. PAGINATION
    describe('getAllAnnonces', () => {
        it('Doit calculer le skip correctement', async () => {
            (prisma.annonce.findMany as jest.Mock).mockResolvedValue([]);
            (prisma.annonce.count as jest.Mock).mockResolvedValue(0);

            await AnnonceService.getAllAnnonces(2, 10); // Page 2

            expect(prisma.annonce.findMany).toHaveBeenCalledWith(expect.objectContaining({
                skip: 10, // (2-1)*10
                take: 10
            }));
        });
    });

    // 2. CRÉATION
    describe('createAnnonce', () => {
        it('Doit créer une annonce avec les données fournies', async () => {
            const userId = 1;
            const input = {
                titre: "Test",
                description: "Desc",
                prix: 1000,
                type: "VENTE" as const,
                dateDispo: new Date().toISOString()
            };

            // Mock du retour Prisma
            (prisma.annonce.create as jest.Mock).mockResolvedValue({ id: 1, ...input, authorId: userId });

            const res = await AnnonceService.createAnnonce(userId, input);

            expect(prisma.annonce.create).toHaveBeenCalledWith({
                data: expect.objectContaining({
                    titre: "Test",
                    authorId: userId,
                    statutPub: "NONPUBLIEE" // Valeur par défaut attendue
                }),
                include: expect.any(Object)
            });
        });
    });

    // 3. MISE À JOUR (Sans vérification de droits ici !)
    describe('updateAnnonce', () => {
        it('Doit mettre à jour les champs donnés', async () => {
            const id = 10;
            const updateData = { prix: 2000 };

            (prisma.annonce.update as jest.Mock).mockResolvedValue({ id, ...updateData });

            await AnnonceService.updateAnnonce(id, updateData);

            expect(prisma.annonce.update).toHaveBeenCalledWith({
                where: { id },
                data: expect.objectContaining({ prix: 2000 }),
                include: expect.any(Object)
            });
        });
    });

    // 4. SUPPRESSION
    describe('deleteAnnonce', () => {
        it('Doit supprimer l\'annonce', async () => {
            (prisma.annonce.delete as jest.Mock).mockResolvedValue({ id: 5 });

            await AnnonceService.deleteAnnonce(5);

            expect(prisma.annonce.delete).toHaveBeenCalledWith({ where: { id: 5 } });
        });
    });
});