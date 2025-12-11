import * as AnnonceService from '../src/services/annonces.service';
import prisma from '../src/client';

// Mock complet de Prisma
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

describe(' Service : Annonces (Logique Pure)', () => {
    afterEach(() => jest.clearAllMocks());

    it('getAllAnnonces : Pagination', async () => {
        (prisma.annonce.findMany as jest.Mock).mockResolvedValue([]);
        (prisma.annonce.count as jest.Mock).mockResolvedValue(0);

        await AnnonceService.getAllAnnonces(2, 5); // Page 2, Limit 5

        expect(prisma.annonce.findMany).toHaveBeenCalledWith(expect.objectContaining({
            skip: 5,
            take: 5
        }));
    });

    it('createAnnonce : Conversion de types', async () => {
        const userId = 10;
        const input = {
            titre: "Test",
            description: "Desc",
            prix: "1000", // String
            type: "VENTE" as const,
            dateDispo: "2025-01-01" // String
        };
        (prisma.annonce.create as jest.Mock).mockResolvedValue({ id: 1 });

        await AnnonceService.createAnnonce(userId, input);

        expect(prisma.annonce.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                authorId: userId,
                prix: 1000, // Doit être un number
                dateDispo: expect.any(Date) // Doit être une Date
            })
        }));
    });

    it('deleteAnnonce : Appel simple', async () => {
        (prisma.annonce.delete as jest.Mock).mockResolvedValue({});
        await AnnonceService.deleteAnnonce(5);
        expect(prisma.annonce.delete).toHaveBeenCalledWith({ where: { id: 5 } });
    });
});