

import { Request, Response } from 'express';
import { checkRights, checkCanCreate } from '../lib/permissions'; // Import de notre Guard
import { AuthRequest } from '../middleware/auth';
// On importe TOUTES les fonctions du service sous le nom "AnnonceService"
import * as AnnonceService from '../services/annonces.service';

// 1. LISTE (GET /annonces)
export const getAnnonces = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    // Appel au Service pour récupérer les données + métadonnées
    const result = await AnnonceService.getAllAnnonces(page, limit);

    res.status(200).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur lors de la récupération des annonces" });
  }
};

// 2. DÉTAILS (GET /annonces/:id)
export const getAnnonceById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    // Appel au Service
    const annonce = await AnnonceService.getAnnonceById(id);

    if (!annonce) {
      return res.status(404).json({ error: "Annonce non trouvée" });
    }

    res.json(annonce);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// 3. CRÉATION (POST /annonces) - Auth requise
export const createAnnonce = async (req: AuthRequest, res: Response) => {
  try {

    checkCanCreate(req.user);
    
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: "Non authentifié" });

    // Appel au Service avec l'ID de l'utilisateur et le corps de la requête
    // Le service gérera la validation des types et les valeurs par défaut
    const newAnnonce = await AnnonceService.createAnnonce(userId, req.body);

    res.status(201).json(newAnnonce);
  } catch (error: any) {
    console.error(error);
    // Si le service lance une erreur (ex: prix invalide), on renvoie 400
    res.status(400).json({ error: error.message || "Erreur lors de la création" });
  }
};

// 4. MODIFICATION (PUT /annonces/:id) - Auth + Propriétaire/Admin requis
// 4. MODIFICATION (PUT /annonces/:id)
export const updateAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);

    // ÉTAPE 1 : RÉCUPÉRER (Pré-requis)
    // On doit chercher l'annonce pour savoir à qui elle appartient
    const existingAnnonce = await AnnonceService.getAnnonceById(id);

    if (!existingAnnonce) {
      return res.status(404).json({ error: "Annonce introuvable" });
    }

    // ÉTAPE 2 : AUTH + RÔLES (Le Juge)
    // On passe l'utilisateur (req.user) et le propriétaire (existingAnnonce.authorId)
    // Si ce n'est pas bon, checkRights lance une erreur (UNAUTHORIZED ou FORBIDDEN)
    checkRights(req.user, existingAnnonce.authorId);

    // ÉTAPE 3 : MISE À JOUR MÉTIER
    // Le service est maintenant "Pur", on ne lui passe plus l'utilisateur, juste les données.
    const updated = await AnnonceService.updateAnnonce(id, req.body);

    res.json(updated);

  } catch (error: any) {
    // Gestion des erreurs du Juge
    if (error.message === "UNAUTHORIZED") return res.status(401).json({ error: "Non authentifié" });
    if (error.message === "FORBIDDEN") return res.status(403).json({ error: "Accès interdit : Vous n'avez pas les droits" });
    if (error.message === "NOT_FOUND") return res.status(404).json({ error: "Annonce introuvable" });

    console.error(error);
    res.status(500).json({ error: "Erreur lors de la modification" });
  }
};


// 5. SUPPRESSION (DELETE /annonces/:id) - Auth + Propriétaire/Admin requis
// src/controllers/annoncesController.ts

export const deleteAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);

    // ÉTAPE 1 : Récupérer le token (Fait par le middleware, dispo dans req.user)

    // PRÉ-REQUIS : Chercher l'annonce
    const annonce = await AnnonceService.getAnnonceById(id);
    if (!annonce) return res.status(404).json({ error: "Introuvable" });

    // ÉTAPE 2 : Auth + Rôles (Le Juge)
    // On bloque ici si c'est pas bon. On n'appelle jamais le service d'update.
    checkRights(req.user, annonce.authorId);

    // ÉTAPE 3 : Mise à jour métier
    await AnnonceService.deleteAnnonce(id);

    res.status(204).send();
  } catch (error: any) {
    // Gestion des erreurs
    if (error.message === "NOT_FOUND") {
      return res.status(404).json({ error: "Annonce introuvable" });
    }
    // Ajout important : Si le service dit "c'est pas le bon user"
    if (error.message === "FORBIDDEN") {
      return res.status(403).json({ error: "Accès interdit" });
    }
    // Ajout important : Si le service dit "t'es pas connecté"
    if (error.message === "UNAUTHORIZED") {
      return res.status(401).json({ error: "Non authentifié" });
    }
    
    console.error(error);
    res.status(500).json({ error: "Erreur lors de la suppression" });
  }
};