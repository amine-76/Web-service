import * as annonceService from '../services/annonces.service';
import * as userService from '../services/authService';
import { checkRights } from '../lib/permissions';

export const resolvers = {
  Query: {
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
    // 1. CRÉATION
    createAnnonce: async (_: any, args: any, context: any) => {
      // Pour la création, on vérifie juste l'authentification
      if (!context.user) throw new Error('Non authentifié');
      
      // Le service reçoit l'ID user pour lier l'annonce, et les données
      return await annonceService.createAnnonce(context.user.userId, args);
    },

    // 2. MODIFICATION
    updateAnnonce: async (_: any, args: any, context: any) => {
      const { id, ...data } = args;

      // ÉTAPE 1 : RÉCUPÉRER (On doit savoir à qui est l'annonce)
      const existingAnnonce = await annonceService.getAnnonceById(id);
      
      if (!existingAnnonce) {
        throw new Error("Annonce non trouvée");
      }

      // ÉTAPE 2 : VÉRIFIER (checkRights est pure : pas de BDD)
      // On lui donne "Qui je suis" (context.user) et "A qui est l'annonce" (existingAnnonce.authorId)
      checkRights(context.user, existingAnnonce.authorId);

      // ÉTAPE 3 : AGIR (Service pur : il exécute sans poser de question)
      return await annonceService.updateAnnonce(id, data);
    },

    // 3. SUPPRESSION
    deleteAnnonce: async (_: any, args: { id: number }, context: any) => {
      // ÉTAPE 1 : Récupérer le token (Fait automatiquement dans context)
      
      // PRÉ-REQUIS : On doit récupérer l'annonce pour savoir à qui elle est
      const annonce = await annonceService.getAnnonceById(args.id);
      if (!annonce) throw new Error("Annonce introuvable");

      // ÉTAPE 2 : Auth + Rôles (Le Juge)
      // On le fait AVANT d'appeler la fonction de modification
      checkRights(context.user, annonce.authorId);

      // ÉTAPE 3 : Mise à jour métier
      return await annonceService.deleteAnnonce(args.id);
    }
  }
};