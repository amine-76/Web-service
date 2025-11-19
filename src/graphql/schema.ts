// La définition des types
// C'est l'équivalent de notre swagger.yaml, mais pour GraphQL.

import { createSchema } from 'graphql-yoga';
import { resolvers } from './resolvers'; // On importe vos résolveurs existants

// Vos définitions de types (les mêmes qu'avant)
const typeDefs = /* GraphQL */ `
  type User {
    id: Int!
    name: String
    email: String!
    role: String!
    annonces: [Annonce]
  }

  type Photo {
    id: Int!
    url: String!
  }

  type Annonce {
    id: Int!
    titre: String!
    description: String!
    prix: Float!
    statutPub: String
    statutBien: String
    dateDispo: String
    createdAt: String
    author: User!
    photos: [Photo]
  }

  type Query {
    annonces(page: Int, limit: Int): [Annonce]
    annonce(id: Int!): Annonce
    me: User
  }

  type Mutation {
    createAnnonce(titre: String!, description: String!, prix: Float!): Annonce
    # Ajoutez les autres mutations plus tard...
  }
`;

// On crée et exporte le schéma complet pour Yoga
export const schema = createSchema({
  typeDefs,
  resolvers,
});