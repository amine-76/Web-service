// On n'importe plus Prisma, mais le SERVICE
import * as annonceService from '../services/annonces.service';
import * as userService from '../services/authService';
import prisma from '../client'; 

export const resolvers = {
  Query: {
    // --- UTILISATION DU SERVICE ---
    annonces: async (_: any, args: { page?: number; limit?: number }) => {
      const { page = 1, limit = 10 } = args;
      // Le service renvoie { data: [...], meta: {...} }
      const result = await annonceService.getAllAnnonces(page, limit);
    
      return result.data; 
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
      
      // CORRECTION : On passe userId en PREMIER, et args (les données) en SECOND
      return await annonceService.createAnnonce(context.user.userId, args);
    },

    updateAnnonce: async (_: any, args: any, context: any) => {
      if (!context.user) throw new Error('Non authentifié');
      const { id, ...data } = args;
      
      try {
        // CORRECTION : On passe userId et role séparément, et data à la fin
        // Signature du service : (id, userId, role, data)
        return await annonceService.updateAnnonce(
          id, 
          context.user.userId, 
          context.user.role, 
          data
        );
      } catch (error: any) {
        if (error.message === "FORBIDDEN") throw new Error("Accès interdit");
        if (error.message === "NOT_FOUND") throw new Error("Annonce non trouvée");
        throw error;
      }
    },

    deleteAnnonce: async (_: any, args: { id: number }, context: any) => {
      if (!context.user) throw new Error('Non authentifié');
      
      try {
        // CORRECTION : On passe userId et role séparément
        // Signature du service : (id, userId, role)
        return await annonceService.deleteAnnonce(
          args.id, 
          context.user.userId, 
          context.user.role
        );
      } catch (error: any) {
        if (error.message === "FORBIDDEN") throw new Error("Accès interdit");
        if (error.message === "NOT_FOUND") throw new Error("Annonce non trouvée");
        throw error;
      }
    }
  }
};