import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/client';

describe('🚀 E2E : REST API', () => {
    let token: string;
    let annonceId: number;
    const userEmail = `rest_${Date.now()}@test.com`;

    afterAll(async () => {
        await prisma.$disconnect();
    });

    it('1. Inscription & Login', async () => {
        // Inscription
        await request(app).post('/auth/signup').send({
            email: userEmail, password: 'password123', name: 'Tester'
        });

        // Login
        const res = await request(app).post('/auth/login').send({
            email: userEmail, password: 'password123'
        });

        expect(res.status).toBe(200);
        expect(res.body.token).toBeDefined();
        token = res.body.token;
    });

    it('2. Création Annonce (POST /annonces)', async () => {
        const res = await request(app)
            .post('/annonces')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titre: 'Maison E2E',
                description: 'Description',
                prix: 200000,
                type: 'VENTE',
                dateDispo: "2025-01-01"
            });

        expect(res.status).toBe(201);
        expect(res.body.titre).toBe('Maison E2E');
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

    it('5. Vérification Suppression', async () => {
        const res = await request(app).get(`/annonces/${annonceId}`);
        expect(res.status).toBe(404);
    });
});