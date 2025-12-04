import request from 'supertest';
import app from "../../src/app";
import prisma from '../../src/client';

describe('🚀 Scénario E2E : GraphQL', () => {
    let token: string;
    let annonceId: number; // Variable pour stocker l'ID

    // 1. SETUP
    it('Setup : Doit récupérer un token via REST', async () => {
        const email = `gql_test_${Date.now()}@e2e.com`;
        
        const signupRes = await request(app).post('/auth/signup').send({
            email: email,
            password: 'password123',
            name: 'GraphQL Tester'
        });

        // On récupère l'ID et on passe l'user en AGENT
        const userId = signupRes.body.user.id;
        await prisma.user.update({
            where: { id: userId },
            data: { role: 'AGENT' }
        });

        const res = await request(app).post('/auth/login').send({
            email: email,
            password: 'password123'
        });

        expect(res.status).toBe(200);
        token = res.body.token;
    });

    // 2. QUERY
    it('Query { annonces } : Doit récupérer la liste', async () => {
        const query = `query { annonces { id titre } }`;

        const res = await request(app)
            .post('/graphql')
            .send({ query });

        expect(res.status).toBe(200);
        expect(res.body.errors).toBeUndefined();
        expect(res.body.data).toBeDefined();
    });

    // 3. MUTATION CRÉATION
    it('Mutation { createAnnonce } : Doit créer avec token', async () => {
        const mutation = `
          mutation {
            createAnnonce(
              titre: "GQL House"
              description: "Test"
              prix: 500000
              type: VENTE 
            ) {
              id
              titre
            }
          }
        `;

        const res = await request(app)
            .post('/graphql')
            .set('Authorization', `Bearer ${token}`)
            .send({ query: mutation });

        expect(res.status).toBe(200);
        expect(res.body.errors).toBeUndefined();
        expect(res.body.data.createAnnonce.titre).toBe("GQL House");

        // 2. On sauvegarde l'ID pour la suite
        annonceId = res.body.data.createAnnonce.id;
    });


    it('Sécurité : Doit refuser la création SANS token', async () => {
        const mutation = `
          mutation {
            createAnnonce(
              titre: "Hacker House"
              description: "Je tente de passer sans ticket"
              prix: 0
              type: VENTE
            ) {
              id
            }
          }
        `;

        const res = await request(app)
            .post('/graphql')
            // PAS de .set('Authorization', ...) ici !
            .send({ query: mutation });

        // On s'attend à ce que GraphQL renvoie une erreur (et data: null)
        expect(res.body.errors).toBeDefined();
        expect(res.body.errors[0].message).toContain("Non authentifié");
    });

    // 4. MUTATION MODIFICATION (Nouveau)
    it('Mutation { updateAnnonce } : Doit modifier le prix', async () => {
        const mutation = `
          mutation {
            updateAnnonce(
              id: ${annonceId}
              prix: 600000
            ) {
              id
              prix
            }
          }
        `;

        const res = await request(app)
            .post('/graphql')
            .set('Authorization', `Bearer ${token}`)
            .send({ query: mutation });

        expect(res.status).toBe(200);
        expect(res.body.errors).toBeUndefined();
        // Vérifie que le prix a bien changé
        expect(res.body.data.updateAnnonce.prix).toBe(600000);
    });

    // 5. MUTATION SUPPRESSION (Nouveau)
    it('Mutation { deleteAnnonce } : Doit supprimer l\'annonce', async () => {
        const mutation = `
          mutation {
            deleteAnnonce(id: ${annonceId})
          }
        `;

        const res = await request(app)
            .post('/graphql')
            .set('Authorization', `Bearer ${token}`)
            .send({ query: mutation });

        expect(res.status).toBe(200);
        expect(res.body.errors).toBeUndefined();
        // Vérifie que la suppression a renvoyé "true"
        expect(res.body.data.deleteAnnonce).toBe(true);
    });
});