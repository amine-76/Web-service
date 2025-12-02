import prisma from '../client';
import { canEditOrDelete } from '../lib/permissions';
import { BienType, StatutPub, StatutBien } from '@prisma/client'; // Import des types Prisma

// --- INTERFACES ---

// Interface pour la création (tous les champs obligatoires du modèle doivent être présents ou gérés)
interface CreateAnnonceInput {
    titre: string;
    description: string; // Obligatoire selon ton schema.prisma
    prix: number | string; // On accepte string pour le convertir
    type: BienType;
    dateDispo: string | Date;
    // Champs optionnels avec valeurs par défaut possibles
    statutPub?: StatutPub;
    statutBien?: StatutBien;
}

// Interface pour la mise à jour (tout est optionnel)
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
 * Récupérer toutes les annonces avec pagination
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
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

/**
 * Récupérer une annonce par son ID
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
 * Créer une nouvelle annonce
 */
export const createAnnonce = async (userId: number, data: CreateAnnonceInput) => {
    // Conversion et validation des données
    const dateDispo = data.dateDispo ? new Date(data.dateDispo) : new Date();
    const prix = Number(data.prix);

    if (isNaN(prix)) {
        throw new Error("INVALID_DATA: Le prix doit être un nombre valide");
    }

    return prisma.annonce.create({
        data: {
            titre: data.titre,
            description: data.description, // Obligatoire
            prix: prix,
            type: data.type,
            dateDispo: dateDispo,
            authorId: userId,
            // Valeurs par défaut gérées par Prisma si non fournies, ou on peut les forcer ici
            statutPub: data.statutPub || 'NONPUBLIEE',
            statutBien: data.statutBien || 'DISPONIBLE'
        },
        include: { 
            author: true,
            photos: true 
        }
    });
};

/**
 * Mettre à jour une annonce
 */
export const updateAnnonce = async (id: number, userId: number, role: string, data: UpdateAnnonceInput) => {
    // 1. Vérifier l'existence
    const existingAnnonce = await prisma.annonce.findUnique({ where: { id } });

    if (!existingAnnonce) {
        throw new Error("NOT_FOUND");
    }

    // 2. Vérifier les droits
    const user = { userId, role };
    if (!canEditOrDelete(user, existingAnnonce.authorId)) {
        throw new Error("FORBIDDEN");
    }

    // 3. Préparer les données (Nettoyage des undefined pour éviter l'erreur TypeScript)
    // On ne met dans l'objet updateData QUE les champs qui ont une valeur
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

    // 4. Exécuter la mise à jour
    return prisma.annonce.update({
        where: { id },
        data: updateData,
        include: { 
            author: true,
            photos: true 
        }
    });
};

/**
 * Supprimer une annonce
 */
export const deleteAnnonce = async (id: number, userId: number, role: string) => {
    const existingAnnonce = await prisma.annonce.findUnique({ where: { id } });

    if (!existingAnnonce) throw new Error("NOT_FOUND");

    const user = { userId, role };
    if (!canEditOrDelete(user, existingAnnonce.authorId)) {
        throw new Error("FORBIDDEN");
    }

    await prisma.annonce.delete({ where: { id } });
    
    return true;
};