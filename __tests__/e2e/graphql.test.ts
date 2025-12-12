import request from 'supertest';
import app from "../../src/app";
import prisma from '../../src/client';

describe('Scénario E2E : GraphQL', () => {
  let token: string;
  let annonceId: number;
  const email = `gql_${Date.now()}@test.com`;

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('Setup : Auth & Promotion AGENT', async () => {
    // 1. Inscription
    const signup = await request(app).post('/auth/signup').send({
      email, password: 'password123', name: 'GQL Agent'
    });
    const userId = signup.body.user.id;

    // 2. Promotion AGENT (Nécessaire pour checkCanCreate)
    await prisma.user.update({ where: { id: userId }, data: { role: 'AGENT' } });

    // 3. Login
    const login = await request(app).post('/auth/login').send({
      email, password: 'password123'
    });
    token = login.body.token;
  });

  it('Mutation : createAnnonce', async () => {
    const mutation = `
          mutation {
            createAnnonce(
              titre: "Villa GraphQL"
              description: "Une super villa"
              prix: 500000
              type: VENTE 
              dateDispo: "2025-06-01"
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

    expect(res.body.errors).toBeUndefined();
    expect(res.body.data.createAnnonce.titre).toBe("Villa GraphQL");
    annonceId = res.body.data.createAnnonce.id;
  });

  it('Mutation : updateAnnonce', async () => {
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

    expect(res.body.errors).toBeUndefined();
    expect(res.body.data.updateAnnonce.prix).toBe(600000);
  });

  it('Mutation : deleteAnnonce', async () => {
    const mutation = `
          mutation {
            deleteAnnonce(id: ${annonceId})
          }
        `;

    const res = await request(app)
      .post('/graphql')
      .set('Authorization', `Bearer ${token}`)
      .send({ query: mutation });

    expect(res.body.data.deleteAnnonce).toBe(true);
  });

  // --- TESTS DES QUERIES (LECTURE) ---
  describe('Queries GraphQL', () => {
    let testAnnonceId: number;

    beforeAll(async () => {
      // Créer une annonce pour les tests de queries
      const mutation = `
        mutation {
          createAnnonce(
            titre: "Query Test Annonce"
            description: "Pour tester les queries"
            prix: 350000
            type: VENTE
            dateDispo: "2025-08-01"
          ) {
            id
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${token}`)
        .send({ query: mutation });

      testAnnonceId = res.body.data.createAnnonce.id;
    });

    it('Query : annonces (liste)', async () => {
      const query = `
        query {
          annonces {
            id
            titre
            prix
            type
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .send({ query });

      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.annonces).toBeInstanceOf(Array);
      expect(res.body.data.annonces.length).toBeGreaterThan(0);
    });

    it('Query : annonce (par ID)', async () => {
      const query = `
        query {
          annonce(id: ${testAnnonceId}) {
            id
            titre
            description
            prix
            type
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .send({ query });

      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.annonce.id).toBe(testAnnonceId);
      expect(res.body.data.annonce.titre).toBe("Query Test Annonce");
    });

    it('Query : me (profil utilisateur connecté)', async () => {
      const query = `
        query {
          me {
            id
            email
            name
            role
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${token}`)
        .send({ query });

      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.me).toBeDefined();
      expect(res.body.data.me.role).toBe('AGENT');
    });

    it('Query : annonce inexistante retourne null', async () => {
      const query = `
        query {
          annonce(id: 999999) {
            id
            titre
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .send({ query });

      expect(res.body.data.annonce).toBeNull();
    });

    it('Query : me sans authentification', async () => {
      const query = `
        query {
          me {
            id
            email
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .send({ query });

      expect(res.body.errors).toBeDefined();
      expect(res.body.errors[0].message).toMatch(/UNAUTHORIZED|Non authentifié/i);
    });

    it('Query : annonces avec pagination', async () => {
      const query = `
        query {
          annonces(page: 1, limit: 5) {
            id
            titre
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .send({ query });

      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.annonces).toBeInstanceOf(Array);
      expect(res.body.data.annonces.length).toBeLessThanOrEqual(5);
    });
  });

  // --- TESTS DE SÉCURITÉ GRAPHQL ---
  describe('Sécurité GraphQL', () => {
    let agentAnnonceId: number;
    let token2: string;

    beforeAll(async () => {
      // Créer une annonce avec le premier agent
      const mutation = `
        mutation {
          createAnnonce(
            titre: "Annonce Agent 1"
            description: "Protected"
            prix: 400000
            type: VENTE
            dateDispo: "2025-09-01"
          ) {
            id
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${token}`)
        .send({ query: mutation });

      agentAnnonceId = res.body.data.createAnnonce.id;

      // Créer un second agent
      const email2 = `gql_agent2_${Date.now()}@test.com`;
      const signup = await request(app).post('/auth/signup').send({
        email: email2,
        password: 'password123',
        name: 'GQL Agent 2'
      });
      const userId2 = signup.body.user.id;

      await prisma.user.update({ where: { id: userId2 }, data: { role: 'AGENT' } });

      const login = await request(app).post('/auth/login').send({
        email: email2,
        password: 'password123'
      });
      token2 = login.body.token;
    });

    it('Interdiction : Modifier l\'annonce d\'un autre agent', async () => {
      const mutation = `
        mutation {
          updateAnnonce(
            id: ${agentAnnonceId}
            prix: 1
          ) {
            id
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${token2}`)
        .send({ query: mutation });

      expect(res.body.errors).toBeDefined();
      expect(res.body.errors[0].message).toContain('FORBIDDEN');
    });

    it('Interdiction : Supprimer l\'annonce d\'un autre agent', async () => {
      const mutation = `
        mutation {
          deleteAnnonce(id: ${agentAnnonceId})
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${token2}`)
        .send({ query: mutation });

      expect(res.body.errors).toBeDefined();
      expect(res.body.errors[0].message).toContain('FORBIDDEN');
    });

    it('Un CLIENT ne peut pas créer d\'annonce via GraphQL', async () => {
      // Créer un CLIENT
      const clientEmail = `gql_client_${Date.now()}@test.com`;
      await request(app).post('/auth/signup').send({
        email: clientEmail,
        password: 'password123',
        name: 'GQL Client'
      });

      const loginRes = await request(app).post('/auth/login').send({
        email: clientEmail,
        password: 'password123'
      });
      const clientToken = loginRes.body.token;

      const mutation = `
        mutation {
          createAnnonce(
            titre: "Test CLIENT"
            description: "Should fail"
            prix: 100000
            type: VENTE
            dateDispo: "2025-01-01"
          ) {
            id
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ query: mutation });

      expect(res.body.errors).toBeDefined();
      expect(res.body.errors[0].message).toContain('FORBIDDEN');
    });
  });

  // --- TESTS GESTION DES UTILISATEURS (ADMIN) ---
  describe('Gestion des utilisateurs (ADMIN)', () => {
    let adminToken: string;
    let createdUserId: number;

    beforeAll(async () => {
      // Créer un utilisateur ADMIN
      const adminEmail = `admin_gql_${Date.now()}@test.com`;
      const signup = await request(app).post('/auth/signup').send({
        email: adminEmail,
        password: 'admin123',
        name: 'Admin GraphQL'
      });
      const adminUserId = signup.body.user.id;

      // Promouvoir en ADMIN
      await prisma.user.update({
        where: { id: adminUserId },
        data: { role: 'ADMIN' }
      });

      // Login
      const login = await request(app).post('/auth/login').send({
        email: adminEmail,
        password: 'admin123'
      });
      adminToken = login.body.token;
    });

    it('Mutation : createUser (ADMIN)', async () => {
      const mutation = `
        mutation {
          createUser(
            email: "test_created_user@test.com"
            name: "Test Created User"
            password: "password123"
            role: "AGENT"
          ) {
            id
            email
            name
            role
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ query: mutation });

      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.createUser.email).toBe("test_created_user@test.com");
      expect(res.body.data.createUser.role).toBe("AGENT");
      createdUserId = res.body.data.createUser.id;
    });

    it('Query : users (liste des utilisateurs - ADMIN)', async () => {
      const query = `
        query {
          users(page: 1, limit: 10) {
            id
            email
            name
            role
            annonces {
              id
              titre
            }
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ query });

      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.users).toBeInstanceOf(Array);
      expect(res.body.data.users.length).toBeGreaterThan(0);
    });

    it('Query : user (détails d\'un utilisateur - ADMIN)', async () => {
      const query = `
        query {
          user(id: ${createdUserId}) {
            id
            email
            name
            role
            annonces {
              id
              titre
              prix
              type
            }
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ query });

      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.user.id).toBe(createdUserId);
      expect(res.body.data.user.email).toBe("test_created_user@test.com");
    });

    it('Mutation : updateUser (ADMIN)', async () => {
      const mutation = `
        mutation {
          updateUser(
            id: ${createdUserId}
            name: "Updated Name"
            role: "CLIENT"
          ) {
            id
            name
            role
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ query: mutation });

      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.updateUser.name).toBe("Updated Name");
      expect(res.body.data.updateUser.role).toBe("CLIENT");
    });

    it('Mutation : deleteUser (ADMIN)', async () => {
      const mutation = `
        mutation {
          deleteUser(id: ${createdUserId})
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ query: mutation });

      expect(res.body.errors).toBeUndefined();
      expect(res.body.data.deleteUser).toBe(true);
    });

    it('Sécurité : Un AGENT ne peut pas lister les utilisateurs', async () => {
      const query = `
        query {
          users {
            id
            email
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${token}`) // Token d'un AGENT
        .send({ query });

      expect(res.body.errors).toBeDefined();
      expect(res.body.errors[0].message).toContain('FORBIDDEN');
    });

    it('Sécurité : Un AGENT ne peut pas créer d\'utilisateur', async () => {
      const mutation = `
        mutation {
          createUser(
            email: "forbidden@test.com"
            name: "Forbidden"
            password: "password123"
          ) {
            id
          }
        }
      `;

      const res = await request(app)
        .post('/graphql')
        .set('Authorization', `Bearer ${token}`) // Token d'un AGENT
        .send({ query: mutation });

      expect(res.body.errors).toBeDefined();
      expect(res.body.errors[0].message).toContain('FORBIDDEN');
    });
  });
});