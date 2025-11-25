import prisma from '../client';
import { canEditOrDelete } from '../lib/permissions';

export const getAllAnnonces = async (page: number, limit: number) => {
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
  return { annonces, total };
};


export const getAnnonceById = async (id: number) => {
  return await prisma.annonce.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, email: true } },
      photos: true
    }
  });
};


export const createAnnonce = async (data: any, userId: number) => {
  const { titre, description, prix, type, dateDispo } = data;

  return await prisma.annonce.create({
    data: {
      titre,
      description,
      prix: Number(prix),
      type: type,
      // Votre logique exacte pour la date
      dateDispo: dateDispo ? new Date(dateDispo) : new Date(),
      authorId: userId
    }
  });
};


export const updateAnnonce = async (id: number, data: any, user: { userId: number, role: string }) => {
  // a. Vérifier si l'annonce existe
  const existingAnnonce = await prisma.annonce.findUnique({ where: { id } });
  
  if (!existingAnnonce) {
    throw new Error("NOT_FOUND"); // Code d'erreur interne
  }

  // b. Vérifier les droits (avec votre helper)
  if (!canEditOrDelete(user, existingAnnonce.authorId)) {
    throw new Error("FORBIDDEN"); // Code d'erreur interne
  }

  // c. Mise à jour
  return await prisma.annonce.update({
    where: { id },
    data: data
  });
};


export const deleteAnnonce = async (id: number, user: { userId: number, role: string }) => {
  const existingAnnonce = await prisma.annonce.findUnique({ where: { id } });
  
  if (!existingAnnonce) {
    throw new Error("NOT_FOUND");
  }

  // Vérification des droits
  if (!canEditOrDelete(user, existingAnnonce.authorId)) {
    throw new Error("FORBIDDEN");
  }

  await prisma.annonce.delete({ where: { id } });
};