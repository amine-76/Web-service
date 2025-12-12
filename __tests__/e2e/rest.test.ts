import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/client';

describe(' Scénario E2E : REST API', () => {
    let token: string;
    let token2: string; // Token d'un autre agent
    let annonceId: number;
    // Email unique pour éviter les collisions
    const userEmail = `rest_${Date.now()}@test.com`;
    const userEmail2 = `rest2_${Date.now()}@test.com`;

    afterAll(async () => {
        await prisma.$disconnect();
    });

    it('1. Inscription & Connexion (En tant qu\'AGENT)', async () => {
        // A. Inscription (Crée un CLIENT par défaut)
        const signupRes = await request(app).post('/auth/signup').send({
            email: userEmail,
            password: 'password123',
            name: 'REST Agent'
        });
        expect(signupRes.status).toBe(201);
        const userId = signupRes.body.user.id;

        // B. IMPORTANT : On le promeut AGENT directement en BDD
        // Car seul un AGENT peut créer une annonce (voir permissions.ts)
        await prisma.user.update({
            where: { id: userId },
            data: { role: 'AGENT' }
        });

        // C. Connexion
        const loginRes = await request(app).post('/auth/login').send({
            email: userEmail,
            password: 'password123'
        });

        expect(loginRes.status).toBe(200);
        token = loginRes.body.token;
    });

    it('2. Création Annonce (POST /annonces)', async () => {
        const res = await request(app)
            .post('/annonces')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titre: 'Maison E2E REST',
                description: 'Test création',
                prix: 200000,
                type: 'VENTE',
                dateDispo: "2025-01-01"
            });

        expect(res.status).toBe(201);
        expect(res.body.titre).toBe('Maison E2E REST');
        annonceId = res.body.id;
    });

    it('3. Modification Annonce (PUT /annonces/:id)', async () => {
        const res = await request(app)
            .put(`/annonces/${annonceId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ prix: 250000 });

        expect(res.status).toBe(200);
        expect(res.body.prix).toBe(250000);
    });

    it('4. Suppression Annonce (DELETE /annonces/:id)', async () => {
        const res = await request(app)
            .delete(`/annonces/${annonceId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(204);
    });

    it('5. Vérification (GET après delete)', async () => {
        const res = await request(app).get(`/annonces/${annonceId}`);
        expect(res.status).toBe(404);
    });

    // --- TESTS DE CAS D'ERREUR ---
    describe('Tests de sécurité et gestion d\'erreurs', () => {
        let protectedAnnonceId: number;

        beforeAll(async () => {
            // Créer une nouvelle annonce pour les tests de sécurité
            const res = await request(app)
                .post('/annonces')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    titre: 'Annonce Protégée',
                    description: 'Pour tests de sécurité',
                    prix: 300000,
                    type: 'VENTE',
                    dateDispo: "2025-02-01"
                });
            protectedAnnonceId = res.body.id;

            // Créer un second agent
            const signup2 = await request(app).post('/auth/signup').send({
                email: userEmail2,
                password: 'password123',
                name: 'Agent 2'
            });
            const userId2 = signup2.body.user.id;

            await prisma.user.update({
                where: { id: userId2 },
                data: { role: 'AGENT' }
            });

            const login2 = await request(app).post('/auth/login').send({
                email: userEmail2,
                password: 'password123'
            });
            token2 = login2.body.token;
        });

        it('400/401 BAD REQUEST : Accès sans token', async () => {
            const res = await request(app)
                .post('/annonces')
                .send({
                    titre: 'Test',
                    description: 'Test',
                    prix: 100000,
                    type: 'VENTE',
                    dateDispo: "2025-01-01"
                });

            expect([400, 401]).toContain(res.status);
        });

        it('401 UNAUTHORIZED : Token invalide', async () => {
            const res = await request(app)
                .put(`/annonces/${protectedAnnonceId}`)
                .set('Authorization', 'Bearer INVALID_TOKEN_123')
                .send({ prix: 999999 });

            expect(res.status).toBe(401);
        });

        it('403 FORBIDDEN : Un agent ne peut pas modifier l\'annonce d\'un autre', async () => {
            const res = await request(app)
                .put(`/annonces/${protectedAnnonceId}`)
                .set('Authorization', `Bearer ${token2}`) // Agent 2 essaie de modifier l'annonce de l'Agent 1
                .send({ prix: 1 });

            expect(res.status).toBe(403);
        });

        it('403 FORBIDDEN : Un agent ne peut pas supprimer l\'annonce d\'un autre', async () => {
            const res = await request(app)
                .delete(`/annonces/${protectedAnnonceId}`)
                .set('Authorization', `Bearer ${token2}`);

            expect(res.status).toBe(403);
        });

        it('404 NOT FOUND : Annonce inexistante', async () => {
            const res = await request(app).get('/annonces/999999');
            expect(res.status).toBe(404);
        });

        it('404 NOT FOUND : Modification d\'une annonce inexistante', async () => {
            const res = await request(app)
                .put('/annonces/999999')
                .set('Authorization', `Bearer ${token}`)
                .send({ prix: 100000 });

            expect(res.status).toBe(404);
        });

        it('400/403 FORBIDDEN : Un CLIENT ne peut pas créer d\'annonce', async () => {
            // Créer un utilisateur CLIENT
            const clientEmail = `client_${Date.now()}@test.com`;
            await request(app).post('/auth/signup').send({
                email: clientEmail,
                password: 'password123',
                name: 'Client Test'
            });

            const loginRes = await request(app).post('/auth/login').send({
                email: clientEmail,
                password: 'password123'
            });
            const clientToken = loginRes.body.token;

            // Essayer de créer une annonce en tant que CLIENT
            const res = await request(app)
                .post('/annonces')
                .set('Authorization', `Bearer ${clientToken}`)
                .send({
                    titre: 'Test CLIENT',
                    description: 'Ne devrait pas fonctionner',
                    prix: 100000,
                    type: 'VENTE',
                    dateDispo: "2025-01-01"
                });

            expect([400, 403]).toContain(res.status);
        });
    });
});