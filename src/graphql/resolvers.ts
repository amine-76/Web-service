// On connecte graphQL avec Prisma

import prisma from '../client';

export const resolvers = {
  Query: {
    // 1. Liste des annonces (avec pagination simple)
    annonces: async (_: any, args: { page?: number; limit?: number }) => {
      const { page = 1, limit = 10 } = args;
      const skip = (page - 1) * limit;
      
      return await prisma.annonce.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { author: true, photos: true } // Évite le problème N+1 simple
      });
    },

    // 2. Détail d'une annonce
    annonce: async (_: any, args: { id: number }) => {
      return await prisma.annonce.findUnique({
        where: { id: args.id },
        include: { author: true, photos: true }
      });
    },

    // 3. Profil (Protégé)
    me: async (_: any, __: any, context: any) => {
      // On vérifie si le contexte contient l'utilisateur (injecté par le middleware)
      if (!context.user) throw new Error('Non authentifié');
      
      return await prisma.user.findUnique({
        where: { id: context.user.userId }
      });
    }
  },

  Mutation: {
    // 4. Création d'annonce (Protégé)
    createAnnonce: async (_: any, args: any, context: any) => {
      if (!context.user) throw new Error('Non authentifié');

      return await prisma.annonce.create({
        data: {
          titre: args.titre,
          description: args.description,
          prix: args.prix,
          type: 'VENTE',
          // On utilise 'connect' pour lier l'utilisateur proprement
          author: {
            connect: { id: Number(context.user.userId) }
          },
          dateDispo: new Date(),
        },
        include: { author: true }
      });
    }
    
    // Vous ajouterez updateAnnonce et deleteAnnonce ici plus tard...
  }
};