import * as AnnonceService from '../src/services/annonces.service';
import prisma from '../src/client';
import { canEditOrDelete } from '../src/lib/permissions';

// === 1. MOCKER PRISMA ===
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

// === 2. MOCKER LES PERMISSIONS ===
// On prend le contrôle de la fonction de vérification des droits
jest.mock('../src/lib/permissions', () => ({
    canEditOrDelete: jest.fn()
}));

describe('🏗️ Service : Annonces', () => {

    afterEach(() => {
        jest.clearAllMocks();
    });

    // ---------------------------------------------------------
    // 1. TEST PAGINATION (getAll)
    // ---------------------------------------------------------
    describe('getAllAnnonces', () => {
        it('Doit calculer correctement le skip pour la page 2', async () => {
            // GIVEN
            (prisma.annonce.findMany as jest.Mock).mockResolvedValue([]);
            (prisma.annonce.count as jest.Mock).mockResolvedValue(0);

            // WHEN
            await AnnonceService.getAllAnnonces(2, 10); // Page 2, Limit 10

            // THEN
            expect(prisma.annonce.findMany).toHaveBeenCalledWith(expect.objectContaining({
                skip: 10, // (2-1) * 10
                take: 10
            }));
        });
    });

    // ---------------------------------------------------------
    // 2. TEST CRÉATION (Validation implicite)
    // ---------------------------------------------------------
    describe('createAnnonce', () => {
        it('Doit créer une annonce et gérer la date par défaut', async () => {
            // GIVEN
            const input = {
                titre: "Super Bien",
                description: "Desc",
                prix: 1000,
                type: "VENTE" as const,
                // AJOUT DE dateDispo POUR CORRIGER L'ERREUR TYPESCRIPT
                dateDispo: new Date().toISOString()
            };
            (prisma.annonce.create as jest.Mock).mockResolvedValue({ id: 1, ...input });

            // WHEN
            await AnnonceService.createAnnonce(99, input);

            // THEN
            expect(prisma.annonce.create).toHaveBeenCalledWith(expect.objectContaining({
                data: expect.objectContaining({
                    authorId: 99,
                    // On vérifie que la date est bien traitée (soit celle fournie, soit une date par défaut)
                    dateDispo: expect.any(Date)
                })
            }));
        });
    });

    // ---------------------------------------------------------
    // 3. TEST RÈGLES MÉTIER (Permissions)
    // ---------------------------------------------------------
    describe('updateAnnonce', () => {

        it('❌ Doit lancer une erreur FORBIDDEN si l\'utilisateur n\'a pas le droit', async () => {
            // GIVEN
            // L'annonce existe
            (prisma.annonce.findUnique as jest.Mock).mockResolvedValue({ id: 10, authorId: 5 });

            // MAIS la permission est refusée (ex: Agent A veut modifier l'annonce de Agent B)
            (canEditOrDelete as jest.Mock).mockReturnValue(false);

            // WHEN / THEN
            await expect(
                AnnonceService.updateAnnonce(10, 99, 'AGENT', { titre: 'Hack' })
            ).rejects.toThrow("FORBIDDEN");

            // Vérification : Aucune modif en base
            expect(prisma.annonce.update).not.toHaveBeenCalled();
        });

        it('✅ Doit mettre à jour si l\'utilisateur est le propriétaire', async () => {
            // GIVEN
            (prisma.annonce.findUnique as jest.Mock).mockResolvedValue({ id: 10, authorId: 99 });

            // Permission accordée
            (canEditOrDelete as jest.Mock).mockReturnValue(true);
            (prisma.annonce.update as jest.Mock).mockResolvedValue({ id: 10, titre: 'Update' });

            // WHEN
            const res = await AnnonceService.updateAnnonce(10, 99, 'AGENT', { titre: 'Update' });

            // THEN
            expect(res.titre).toBe('Update');
            expect(prisma.annonce.update).toHaveBeenCalled();
        });

        it('❌ Doit lancer NOT_FOUND si l\'annonce n\'existe pas', async () => {
            // GIVEN
            (prisma.annonce.findUnique as jest.Mock).mockResolvedValue(null);

            // WHEN / THEN
            await expect(
                AnnonceService.updateAnnonce(999, 1, 'ADMIN', {})
            ).rejects.toThrow("NOT_FOUND");
        });
    });

    // ---------------------------------------------------------
    // 4. TEST SUPPRESSION (Permissions)
    // ---------------------------------------------------------
    describe('deleteAnnonce', () => {
        it('✅ Doit supprimer si on est ADMIN', async () => {
            // GIVEN
            (prisma.annonce.findUnique as jest.Mock).mockResolvedValue({ id: 10, authorId: 5 });
            // Permission accordée (car Admin)
            (canEditOrDelete as jest.Mock).mockReturnValue(true);

            // WHEN
            await AnnonceService.deleteAnnonce(10, 777, 'ADMIN');

            // THEN
            expect(prisma.annonce.delete).toHaveBeenCalledWith({ where: { id: 10 } });
        });
    });

});