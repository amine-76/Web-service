import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/client';

describe(' Scénario E2E : REST API', () => {
    let token: string;
    let annonceId: number;
    // Email unique pour éviter les collisions
    const userEmail = `rest_${Date.now()}@test.com`;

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
});