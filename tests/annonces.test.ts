import request from 'supertest';
import app from '../src/app';
import prisma from '../src/client';
import { it } from 'node:test';

// === AVANT TOUT : ON VIDE LA BASE de DONNEES===
beforeAll(async () => {
    // On utilise try/catch au cas où les tables n'existent pas encore ou sont déjà vides
    try { await prisma.question.deleteMany(); } catch (e) { }
    try { await prisma.photo.deleteMany(); } catch (e) { }
    try { await prisma.annonce.deleteMany(); } catch (e) { }
    try { await prisma.user.deleteMany(); } catch (e) { }
});


// === APRÈS TOUT : DÉCONNEXION ===
// Indispensable pour que Jest s'arrête proprement
afterAll(async () => {
    await prisma.$disconnect();
});


describe(' Scénario E2E : Auth & Annonces', () => {
    let token: string;
    // Inscription d'un utilisateur
    it('devrait inscrire un utilisateur', async () => {
        const res = await request(app).post('/auth/signup').send({
            email: 'testeur@e2e.com',
            password: 'password123',
            name: 'Jean Testeur'
        });
        expect(res.status).toBe(201);
    });

    // 2. CONNEXION (Récupération du Token)
    it('devrait connecter l\'utilisateur', async () => {
        const res = await request(app).post('/auth/login').send({
            email: 'testeur@e2e.com',
            password: 'password123'
        });
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('token');

        token = res.body.token; // On sauvegarde le token pour les tests suivants
    });

    // 3. CRÉATION D'ANNONCE (Authentifiée)
    it('devrait créer une annonce avec le token', async () => {
        const res = await request(app)
            .post('/annonces')
            .set('Authorization', `Bearer ${token}`) // On ajoute le token dans le header
            .send({
                titre: "Maison Test E2E",
                description: "Description test",
                prix: 200000,
                // Adapte ces champs selon ton schema.prisma actuel
                type: "VENTE",
                dateDispo: "2025-01-01T00:00:00.000Z"
            });

        expect(res.status).toBe(201);
        expect(res.body.titre).toBe("Maison Test E2E");
    });

    // 4. SÉCURITÉ (Sans Token)
    it('devrait refuser la création sans token (401)', async () => {
        const res = await request(app)
            .post('/annonces')
            .send({
                titre: "Maison Hacker",
                prix: 0
            });
        expect(res.status).toBe(401);
    });


    // 5. LISTE DES ANNONCES
    it('devrait récupérer la liste des annonces', async () => {
        const res = await request(app).get('/annonces');
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.data)).toBe(true);
        expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
})