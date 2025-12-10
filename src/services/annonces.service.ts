import prisma from '../client';
import { BienType, StatutPub, StatutBien } from '@prisma/client';

// --- INTERFACES (Gardées pour le typage) ---
interface CreateAnnonceInput {
    titre: string;
    description: string;
    prix: number | string;
    type: BienType;
    dateDispo: string | Date;
    statutPub?: StatutPub;
    statutBien?: StatutBien;
}

interface UpdateAnnonceInput {
    titre?: string;
    description?: string;
    prix?: number | string;
    type?: BienType;
    dateDispo?: string | Date;
    statutPub?: StatutPub;
    statutBien?: StatutBien;
}

// --- SERVICES ---

/**
 * Récupérer toutes les annonces
 */
export const getAllAnnonces = async (page: number, limit: number) => {
    const skip = (page - 1) * limit;
    const annonces = await prisma.annonce.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
            author: { select: { id: true, name: true, email: true, role: true } },
            photos: true
        }
    });
    const total = await prisma.annonce.count();
    return {
        data: annonces,
        meta: { total, page, limit, totalPages: Math.ceil(total / limit) }
    };
};

/**
 * Récupérer une annonce par ID
 * (Utilisé aussi pour l'Étape 1 : Récupérer avant de vérifier)
 */
export const getAnnonceById = async (id: number) => {
    return prisma.annonce.findUnique({
        where: { id },
        include: {
            author: { select: { id: true, name: true, email: true, role: true } },
            photos: true
        }
    });
};

/**
 * Créer une annonce
 * (On suppose que l'auth est vérifiée par l'appelant)
 */
export const createAnnonce = async (userId: number, data: CreateAnnonceInput) => {
    const dateDispo = data.dateDispo ? new Date(data.dateDispo) : new Date();
    const prix = Number(data.prix);
    if (isNaN(prix)) throw new Error("INVALID_DATA: Prix invalide");

    return prisma.annonce.create({
        data: {
            titre: data.titre,
            description: data.description,
            prix: prix,
            type: data.type,
            dateDispo: dateDispo,
            authorId: userId,
            statutPub: data.statutPub || 'NONPUBLIEE',
            statutBien: data.statutBien || 'DISPONIBLE'
        },
        include: { author: true, photos: true }
    });
};

/**
 * Mettre à jour une annonce
 * Étape 3 : Exécution pure. L'appelant DOIT avoir vérifié les droits avant.
 */
export const updateAnnonce = async (id: number, data: UpdateAnnonceInput) => {
    // Note : On ne vérifie pas l'existence ici car l'appelant a dû le faire 
    // à l'étape 1 (getAnnonceById), mais Prisma le gérera s'il y a un souci.
    
    // Préparation données
    const updateData: any = {};
    if (data.titre !== undefined) updateData.titre = data.titre;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.type !== undefined) updateData.type = data.type;
    if (data.statutPub !== undefined) updateData.statutPub = data.statutPub;
    if (data.statutBien !== undefined) updateData.statutBien = data.statutBien;

    if (data.prix !== undefined) {
        const prixNb = Number(data.prix);
        if (!isNaN(prixNb)) updateData.prix = prixNb;
    }

    if (data.dateDispo !== undefined) {
        updateData.dateDispo = new Date(data.dateDispo);
    }

    return prisma.annonce.update({
        where: { id },
        data: updateData,
        include: { author: true, photos: true }
    });
};

/**
 * Supprimer une annonce
 * Étape 3 : Exécution pure.
 */
export const deleteAnnonce = async (id: number) => {
    return prisma.annonce.delete({ where: { id } });
};