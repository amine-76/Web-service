// On n'importe plus Prisma, mais le SERVICE
import * as annonceService from '../services/annoncesService';
import * as userService from '../services/authService';
import prisma from '../client'; 

export const resolvers = {
  Query: {
    // --- UTILISATION DU SERVICE ---
    annonces: async (_: any, args: { page?: number; limit?: number }) => {
      const { page = 1, limit = 10 } = args;
      // On appelle la MÊME fonction que le contrôleur REST
      const result = await annonceService.getAllAnnonces(page, limit);
      return result.annonces; 
    },

    annonce: async (_: any, args: { id: number }) => {
      // On appelle le service
      return await annonceService.getAnnonceById(args.id);
    },

    me: async (_: any, __: any, context: any) => {
      if (!context.user) throw new Error('Non authentifié');
      return await userService.getUserProfile(context.user.userId)
    }
  },

  Mutation: {
    // --- UTILISATION DU SERVICE ---
    createAnnonce: async (_: any, args: any, context: any) => {
      if (!context.user) throw new Error('Non authentifié');
      
      // Le service contient déjà la logique Prisma
      return await annonceService.createAnnonce(args, context.user.userId);
    },

    updateAnnonce: async (_: any, args: any, context: any) => {
      if (!context.user) throw new Error('Non authentifié');
      const { id, ...data } = args;
      
      // Le service contient déjà la vérification des droits (canEditOrDelete)
      // On doit juste mapper l'erreur du service vers une erreur GraphQL si besoin
      try {
        return await annonceService.updateAnnonce(id, data, context.user);
      } catch (error: any) {
        if (error.message === "FORBIDDEN") throw new Error("Accès interdit");
        if (error.message === "NOT_FOUND") throw new Error("Annonce non trouvée");
        throw error;
      }
    },

    deleteAnnonce: async (_: any, args: { id: number }, context: any) => {
      if (!context.user) throw new Error('Non authentifié');
      
      try {
        return await annonceService.deleteAnnonce(args.id, context.user);
      } catch (error: any) {
        if (error.message === "FORBIDDEN") throw new Error("Accès interdit");
        if (error.message === "NOT_FOUND") throw new Error("Annonce non trouvée");
        throw error;
      }
    }
  }
};