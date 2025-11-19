// C'est ici que se trouve la logique. C'est cette fonction qui va recevoir la demande, 
// calculer la pagination, et demander les données à Prisma.

import { Request, Response } from 'express';
import prisma from '../client'; // On utilise le client qu'on vient de créer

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