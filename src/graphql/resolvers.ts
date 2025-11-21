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
    createAnnonce: async (_: any, args: any, context: any) => {
      // 1. Sécurité : Vérifier si l'utilisateur est connecté
      if (!context.user) {
        throw new Error('Non authentifié');
      }

      // 2. Appel Prisma
      return await prisma.annonce.create({
        data: {
          titre: args.titre,
          description: args.description,
          prix: args.prix,
          type: args.type, // <--- On passe le type reçu (VENTE ou LOCATION)
          
          // Champs obligatoires avec valeurs par défaut
          dateDispo: new Date(), 
          statutPub: 'NONPUBLIEE',
          statutBien: 'DISPONIBLE',

          // 3. Liaison avec l'auteur (via le token)
          author: {
            connect: { id: Number(context.user.userId) }
          }
        },
        include: { author: true }
      });
    },

    // 2. MODIFICATION
    updateAnnonce: async (_: any, args: any, context: any) => {
      try {
        // 1. Sécurité : Utilisateur connecté
        if (!context.user) throw new Error('Non authentifié');

        const { id, ...dataToUpdate } = args; // On sépare l'ID des données à modifier

        // 2. Vérifier l'existence de l'annonce
        const annonce = await prisma.annonce.findUnique({ where: { id } });
        if (!annonce) throw new Error('Annonce non trouvée');

        // 3. Vérifier les droits (Admin ou Auteur)
        const isAuthor = annonce.authorId === context.user.userId;
        const isAdmin = context.user.role === 'ADMIN';

        if (!isAuthor && !isAdmin) {
          throw new Error("Accès interdit : Vous n'avez pas le droit de modifier cette annonce.");
        }

        // 4. Mise à jour
        return await prisma.annonce.update({
          where: { id },
          data: {
            ...dataToUpdate, // Applique tous les champs envoyés (titre, prix, etc.)
            // Si on veut mettre à jour la date de modif manuellement :
            // updatedAt: new Date() (Prisma le fait souvent tout seul via @updatedAt)
          },
          include: { author: true, photos: true }
        });

      } catch (error: any) {
        console.error("Erreur GraphQL updateAnnonce:", error);
        throw new Error(error.message || "Erreur serveur lors de la modification");
      }
    },

    // 3. SUPPRESSION
    deleteAnnonce: async (_: any, args: { id: number }, context: any) => {
      if (!context.user) throw new Error('Non authentifié');

      // A. Vérifier l'existence
      const annonce = await prisma.annonce.findUnique({ where: { id: args.id } });
      if (!annonce) throw new Error('Annonce non trouvée');

      // B. Vérifier les droits
      const isAuthor = annonce.authorId === context.user.userId;
      const isAdmin = context.user.role === 'ADMIN';

      if (!isAuthor && !isAdmin) {
        throw new Error('Accès interdit');
      }

      // C. Suppression
      await prisma.annonce.delete({ where: { id: args.id } });
      return true;
    }
  }
};