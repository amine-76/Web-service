//Ce test valide le parcours d'un utilisateur complet via les routes HTTP classiques. 

import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/client';

describe('🚀 Scénario E2E : REST API', () => {
    let token: string;
    let userId: number;
    let annonceId: number;

    // Email unique pour éviter les conflits si on relance les tests
    const userEmail = `e2e_rest_${Date.now()}@test.com`;

    afterAll(async () => {
        await prisma.$disconnect();
    });

    // 1. AUTHENTIFICATION
    it('1. Inscription et Connexion', async () => {
        // A. Inscription
        const signupRes = await request(app).post('/auth/signup').send({
            email: userEmail,
            password: 'password123',
            name: 'REST Tester'
        });
        expect(signupRes.status).toBe(201);
        userId = signupRes.body.user.id;

        await prisma.user.update({
            where: { id: userId },
            data: { role: 'AGENT' }
        });

        // B. Connexion
        const loginRes = await request(app).post('/auth/login').send({
            email: userEmail,
            password: 'password123'
        });
        expect(loginRes.status).toBe(200);
        expect(loginRes.body).toHaveProperty('token');
        
        token = loginRes.body.token; // On garde le token pour la suite !
    });

    // 2. SÉCURITÉ
    it('2. Doit refuser la création sans token', async () => {
        const res = await request(app).post('/annonces').send({
            titre: 'Annonce Pirate',
            prix: 100,
            type: 'VENTE'
        });
        // Doit être 401 (si pas de token) ou 403 (si token invalide)
        expect([401, 403]).toContain(res.status);
    });

    // 3. CRÉATION (Avec Token)
    it('3. Doit créer une annonce avec le token', async () => {
        const res = await request(app)
            .post('/annonces')
            .set('Authorization', `Bearer ${token}`) // <--- Le sésame
            .send({
                titre: 'Maison E2E',
                description: 'Test E2E REST',
                prix: 250000,
                type: 'VENTE',
                dateDispo: new Date().toISOString()
            });

        expect(res.status).toBe(201);
        expect(res.body.titre).toBe('Maison E2E');
        annonceId = res.body.id; // On garde l'ID pour modifier/supprimer
    });

    // 4. MODIFICATION
    it('4. Doit modifier l\'annonce', async () => {
        const res = await request(app)
            .put(`/annonces/${annonceId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                titre: 'Maison E2E Modifiée',
                prix: 300000
            });

        expect(res.status).toBe(200);
        expect(res.body.titre).toBe('Maison E2E Modifiée');
        expect(res.body.prix).toBe(300000);
    });

    // 5. SUPPRESSION
    it('5. Doit supprimer l\'annonce', async () => {
        const res = await request(app)
            .delete(`/annonces/${annonceId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(204); // No Content
    });

    // 6. VÉRIFICATION
    it('6. L\'annonce ne doit plus exister', async () => {
        const res = await request(app).get(`/annonces/${annonceId}`);
        expect(res.status).toBe(404);
    });
});