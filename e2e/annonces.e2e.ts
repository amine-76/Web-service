import request from 'supertest';
import app from '../src/app';
import prisma from '../src/client';

beforeAll(async () => {
    try { await prisma.question.deleteMany(); } catch (e) { }
    try { await prisma.photo.deleteMany(); } catch (e) { }
    try { await prisma.annonce.deleteMany(); } catch (e) { }
    try { await prisma.user.deleteMany(); } catch (e) { }
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe('E2E: Scénario complet REST', () => {
    let token: string;
    let annonceId: number; // On va stocker l'ID ici pour le réutiliser

    // 1. LOGIN & AUTH (Validé ✅)
    it('inscrit et connecte un utilisateur', async () => {
        await request(app).post('/auth/signup').send({
            email: 'e2e@test.com', password: 'password123', name: 'Tester'
        });

        const res = await request(app).post('/auth/login').send({
            email: 'e2e@test.com', password: 'password123'
        });
        token = res.body.token;
        expect(res.status).toBe(200);
    });

    // 2. CRÉATION (Validé ✅)
    it('crée une annonce', async () => {
        const res = await request(app)
            .post('/annonces')
            .set('Authorization', `Bearer ${token}`) // Test endpoint protégé
            .send({
                titre: "Annonce Initiale",
                description: "Description test",
                prix: 100,
                type: "VENTE"
            });

        expect(res.status).toBe(201);
        annonceId = res.body.id; // IMPORTANT : On garde l'ID pour la suite
    });

    // 3. MODIFICATION (C'était Manquant ❌ -> Ajouté)
    it('modifie l\'annonce créée', async () => {
        const res = await request(app)
            .put(`/annonces/${annonceId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                titre: "Annonce Modifiée",
                prix: 200
            });

        expect(res.status).toBe(200);
        expect(res.body.titre).toBe("Annonce Modifiée"); // On vérifie le changement
    });

    // 4. SUPPRESSION (C'était Manquant ❌ -> Ajouté)
    it('supprime l\'annonce', async () => {
        const res = await request(app)
            .delete(`/annonces/${annonceId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(204); // 204 No Content est le standard pour un delete réussi
    });

});