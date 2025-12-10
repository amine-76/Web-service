// Le dictionnaire

import { createSchema } from 'graphql-yoga';
import { resolvers } from './resolvers';

const typeDefs = /* GraphQL */ `
  # 1. Définition de l'Enum (pour correspondre à Prisma)
  enum BienType {
    VENTE
    LOCATION
  }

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
    type: BienType!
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
    createAnnonce(
      titre: String!, 
      description: String!, 
      prix: Float!, 
      type: BienType! 
      dateDispo: String
      statutPub: String
      statutBien: String
    ): Annonce


    # Modification : on peut modifier titre, description, prix, statut... (tous optionnels)
    updateAnnonce(
      id: Int!
      titre: String
      description: String
      prix: Float
      type: BienType
      statutPub: String
      statutBien: String
      dateDispo: String
    ): Annonce
    
    # Suppression : renvoie true si succès
    deleteAnnonce(id: Int!): Boolean
  }
`;

export const schema = createSchema({
  typeDefs,
  resolvers,
});