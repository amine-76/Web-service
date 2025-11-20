import { Request, Response } from 'express';
import prisma from '../client';
// Assure-toi que le chemin est bon vers ton interface AuthRequest
import { AuthRequest } from '../middleware/auth';

// 1. LISTE
export const getAnnonces = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const annonces = await prisma.annonce.findMany({
      skip: skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, name: true, email: true } },
        photos: true
      }
    });

    const total = await prisma.annonce.count();

    res.status(200).json({
      data: annonces,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur lors de la récupération" });
  }
};

// 2. DÉTAILS (GET /annonces/:id)
export const getAnnonceById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    const annonce = await prisma.annonce.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, email: true } },
        photos: true
      }
    });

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

    if (!userId) return res.status(401).json({ error: "Utilisateur non authentifié" });

    // Si vous avez d'autres champs obligatoires (comme 'type', 'dateDispo'), ajoutez-les ici
    const { titre, description, prix, ...autresChamps } = req.body;

    const newAnnonce = await prisma.annonce.create({
      data: {
        titre,
        description,
        prix: Number(prix),
        // J'utilise le spread operator (...autresChamps) pour passer d'éventuels autres champs
        // présents dans votre body (ex: type, dateDispo, etc.) s'ils existent dans votre Prisma
        ...autresChamps,
        authorId: userId
      }
    });

    res.status(201).json(newAnnonce);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Erreur lors de la création (vérifiez les données)" });
  }
};

// 4. MODIFICATION (PUT /annonces/:id) - Auth + Propriétaire/Admin requis
export const updateAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    // a. Vérifier si l'annonce existe
    const existingAnnonce = await prisma.annonce.findUnique({ where: { id } });
    if (!existingAnnonce) return res.status(404).json({ error: "Annonce introuvable" });

    // b. Vérifier les droits : Soit Admin, soit l'Auteur
    if (userRole !== 'ADMIN' && existingAnnonce.authorId !== userId) {
      return res.status(403).json({ error: "Vous n'avez pas le droit de modifier cette annonce" });
    }

    // c. Mise à jour
    // Prisma ignorera les champs qui ne sont pas dans le modèle si req.body contient du surplus
    const updated = await prisma.annonce.update({
      where: { id },
      data: req.body
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la modification" });
  }
};

// 5. SUPPRESSION (DELETE /annonces/:id) - Auth + Propriétaire/Admin requis
export const deleteAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    const existingAnnonce = await prisma.annonce.findUnique({ where: { id } });
    if (!existingAnnonce) return res.status(404).json({ error: "Annonce introuvable" });

    // Vérification des droits
    if (userRole !== 'ADMIN' && existingAnnonce.authorId !== userId) {
      return res.status(403).json({ error: "Interdit : Seul l'auteur ou un Admin peut supprimer." });
    }

    await prisma.annonce.delete({ where: { id } });

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la suppression" });
  }
};