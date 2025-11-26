// ... imports et setup ...

import { request } from "http";

describe('🚀 Scénario E2E : GraphQL', () => {
    let token: string;

    // 1. SETUP
    it('Setup : Doit récupérer un token via REST', async () => {
        // Inscription
        await request(app).post('/auth/signup').send({
            email: 'gql_test@e2e.com',
            password: 'password123',
            name: 'GraphQL Tester'
        });

        // Login
        const res = await request(app).post('/auth/login').send({
            email: 'gql_test@e2e.com',
            password: 'password123'
        });

        // DEBUG : Affiche l'erreur si ce n'est pas 200
        if (res.status !== 200) console.error(res.body);

        expect(res.status).toBe(200);
        token = res.body.token;
    });

    // 2. QUERY (Doit marcher sans token)
    it('Query { annonces } : Doit récupérer la liste', async () => {
        const query = `query { annonces { id titre } }`;

        const res = await request(app)
            .post('/graphql')
            .send({ query });

        expect(res.status).toBe(200);
        expect(res.body.errors).toBeUndefined(); // Vérifie qu'il n'y a pas d'erreur
        expect(res.body.data).toBeDefined();
    });

    // 3. MUTATION (Doit marcher AVEC token)
    it('Mutation { createAnnonce } : Doit créer avec token', async () => {
        const mutation = `
      mutation {
        createAnnonce(titre: "GQL House", description: "Test", prix: 500000) {
          id
          titre
        }
      }
    `;

        const res = await request(app)
            .post('/graphql')
            .set('Authorization', `Bearer ${token}`) // On envoie le token
            .send({ query: mutation });

        expect(res.status).toBe(200);
        expect(res.body.errors).toBeUndefined();
        expect(res.body.data.createAnnonce.titre).toBe("GQL House");
    });
});