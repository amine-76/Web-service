import request from 'supertest'; 
import app from "../src/app";

describe('🚀 Scénario E2E : GraphQL', () => {
    let token: string;

    // 1. SETUP
    it('Setup : Doit récupérer un token via REST', async () => {
        // Inscription (on utilise un email unique avec un timestamp pour éviter les conflits si on relance les tests)
        const email = `gql_test_${Date.now()}@e2e.com`;
        
        await request(app).post('/auth/signup').send({
            email: email,
            password: 'password123',
            name: 'GraphQL Tester'
        });

        // Login
        const res = await request(app).post('/auth/login').send({
            email: email,
            password: 'password123'
        });

        if (res.status !== 200) console.error(res.body);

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

    // 3. MUTATION
    it('Mutation { createAnnonce } : Doit créer avec token', async () => {
        // 2. CORRECTION : Ajout de l'argument obligatoire 'type: VENTE'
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

        // Debug si erreur
        if (res.body.errors) console.error("Erreur GraphQL:", JSON.stringify(res.body.errors, null, 2));

        expect(res.status).toBe(200);
        expect(res.body.errors).toBeUndefined();
        expect(res.body.data.createAnnonce.titre).toBe("GQL House");
    });
});