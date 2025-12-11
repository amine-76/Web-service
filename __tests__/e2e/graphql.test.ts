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
});