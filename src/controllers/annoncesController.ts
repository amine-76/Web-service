import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as annonceService from '../services/annoncesService';

export const getAnnonces = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const result = await annonceService.getAllAnnonces(page, limit);

    res.status(200).json({
      data: result.annonces,
      meta: {
        total: result.total,
        page,
        limit,
        totalPages: Math.ceil(result.total / limit)
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur lors de la récupération des annonces" });
  }
};


export const getAnnonceById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const annonce = await annonceService.getAnnonceById(id);

    if (!annonce) {
      return res.status(404).json({ error: "Annonce non trouvée" });
    }

    res.json(annonce);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};


// CRÉATION (POST /annonces)
export const createAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) return res.status(401).json({ error: "Utilisateur non authentifié" });

    // Appel du service (qui gère la date, le type, etc.)
    const newAnnonce = await annonceService.createAnnonce(req.body, userId);

    res.status(201).json(newAnnonce);
  } catch (error) {
    console.error(error);
    // Votre message d'erreur original
    res.status(400).json({ error: "Erreur lors de la création. Vérifiez que 'type', 'titre' et 'prix' sont bien présents." });
  }
};


// MODIFICATION (PUT /annonces/:id)
export const updateAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const user = req.user; 

    if (!user) return res.status(401).json({ error: "Utilisateur non authentifié" });

    // Appel du service
    const updated = await annonceService.updateAnnonce(id, req.body, user);

    res.json(updated);

  } catch (error: any) {
    // On garde vos messages d'erreur EXACTS
    if (error.message === "NOT_FOUND") {
        return res.status(404).json({ error: "Annonce introuvable" });
    }
    if (error.message === "FORBIDDEN") {
        return res.status(403).json({ error: "Vous n'avez pas le droit de modifier cette annonce" });
    }
    
    res.status(500).json({ error: "Erreur lors de la modification" });
  }
};


// SUPPRESSION (DELETE /annonces/:id)
export const deleteAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const user = req.user;

    if (!user) return res.status(401).json({ error: "Utilisateur non authentifié" });

    // Appel du service
    await annonceService.deleteAnnonce(id, user);

    res.status(204).send();

  } catch (error: any) {
    // On garde vos messages d'erreur EXACTS
    if (error.message === "NOT_FOUND") {
        return res.status(404).json({ error: "Annonce introuvable" });
    }
    if (error.message === "FORBIDDEN") {
        return res.status(403).json({ error: "Interdit : Seul l'auteur ou un Admin peut supprimer." });
    }

    res.status(500).json({ error: "Erreur lors de la suppression" });
  }
};