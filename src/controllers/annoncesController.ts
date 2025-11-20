// C'est ici que se trouve la logique. C'est cette fonction qui va recevoir la demande, 
// calculer la pagination, et demander les données à Prisma.

import { Request, Response } from 'express';
import prisma from '../client'; // On utilise le client qu'on vient de créer
import { AuthRequest } from '../middleware/auth';
import { canEditOrDelete } from '../lib/permissions';

export const getAnnonces = async (req: Request, res: Response) => {
  try {
    // 1. Pagination (comme demandé dans le Swagger)
    // On lit les paramètres ?page=1&limit=10 dans l'URL
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // 2. Requête Prisma
    const annonces = await prisma.annonce.findMany({
      skip: skip,
      take: limit,
      orderBy: { createdAt: 'desc' }, // Les plus récentes d'abord
      include: {
        // On inclut les infos de l'auteur (sans le mot de passe)
        author: {
          select: { id: true, name: true, email: true }
        },
        // On inclut les photos
        photos: true
      }
    });

    // 3. Compter le total pour l'info de pagination
    const total = await prisma.annonce.count();

    // 4. Réponse JSON
    res.status(200).json({
      data: annonces,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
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


// CRÉATION (POST /annonces) - Auth requise
export const createAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) return res.status(401).json({ error: "Utilisateur non authentifié" });

    // 1. On extrait EXPLICITEMENT tous les champs nécessaires
    const { titre, description, prix, type, dateDispo } = req.body;

    // 2. On crée l'annonce en convertissant les types si besoin
    const newAnnonce = await prisma.annonce.create({
      data: {
        titre,
        description,
        prix: Number(prix), // Conversion en nombre
        type: type,         // Champ obligatoire (VENTE ou LOCATION)
        
        // Conversion de la date (string -> Date)
        // Si aucune date n'est fournie, on met la date d'aujourd'hui par défaut
        dateDispo: dateDispo ? new Date(dateDispo) : new Date(),
        authorId: userId
      }
    });

    res.status(201).json(newAnnonce);
  } catch (error) {
    console.error(error);
    // Le status 400 est bien pour une erreur de validation (champ manquant, mauvais type...)
    res.status(400).json({ error: "Erreur lors de la création. Vérifiez que 'type', 'titre' et 'prix' sont bien présents." });
  }
};


// MODIFICATION (PUT /annonces/:id) - Auth + Propriétaire/Admin requis
export const updateAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const user = req.user; // On récupère l'objet user complet (id + role)

    if (!user) return res.status(401).json({ error: "Utilisateur non authentifié" });

    // a. Vérifier si l'annonce existe
    const existingAnnonce = await prisma.annonce.findUnique({ where: { id } });
    if (!existingAnnonce) return res.status(404).json({ error: "Annonce introuvable" });

    // b. Vérifier les droits via le Helper
    // On passe l'utilisateur connecté et l'ID de l'auteur de l'annonce
    if (!canEditOrDelete(user, existingAnnonce.authorId)) {
      return res.status(403).json({ error: "Vous n'avez pas le droit de modifier cette annonce" });
    }

    // c. Mise à jour
    const updated = await prisma.annonce.update({
      where: { id },
      data: req.body
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la modification" });
  }
};



// SUPPRESSION (DELETE /annonces/:id) - Auth + Propriétaire/Admin requis
export const deleteAnnonce = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const user = req.user;

    if (!user) return res.status(401).json({ error: "Utilisateur non authentifié" });

    const existingAnnonce = await prisma.annonce.findUnique({ where: { id } });
    if (!existingAnnonce) return res.status(404).json({ error: "Annonce introuvable" });

    // Vérification des droits via le Helper
    if (!canEditOrDelete(user, existingAnnonce.authorId)) {
      return res.status(403).json({ error: "Interdit : Seul l'auteur ou un Admin peut supprimer." });
    }

    await prisma.annonce.delete({ where: { id } });

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la suppression" });
  }
};
