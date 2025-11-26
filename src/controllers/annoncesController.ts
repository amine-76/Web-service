import { Request, Response } from 'express';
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
export const updateAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user?.userId;
    const role = req.user?.role || '';

    if (!userId) return res.status(401).json({ error: "Non authentifié" });

    // Appel au Service
    const updated = await AnnonceService.updateAnnonce(id, userId, role, req.body);

    res.json(updated);

  } catch (error: any) {
    // Gestion des erreurs spécifiques levées par le service
    if (error.message === "NOT_FOUND") {
      return res.status(404).json({ error: "Annonce introuvable" });
    }
    if (error.message === "FORBIDDEN") {
      return res.status(403).json({ error: "Accès interdit : Vous n'avez pas les droits" });
    }

    console.error(error);
    res.status(500).json({ error: "Erreur lors de la modification" });
  }
};

// 5. SUPPRESSION (DELETE /annonces/:id) - Auth + Propriétaire/Admin requis
export const deleteAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user?.userId;
    const role = req.user?.role || '';

    if (!userId) return res.status(401).json({ error: "Non authentifié" });

    // Appel au Service
    await AnnonceService.deleteAnnonce(id, userId, role);

    // 204 No Content (Succès)
    res.status(204).send();

  } catch (error: any) {
    // Gestion des erreurs spécifiques
    if (error.message === "NOT_FOUND") {
      return res.status(404).json({ error: "Annonce introuvable" });
    }
    if (error.message === "FORBIDDEN") {
      return res.status(403).json({ error: "Accès interdit : Vous n'avez pas les droits" });
    }

    console.error(error);
    res.status(500).json({ error: "Erreur lors de la suppression" });
  }
};