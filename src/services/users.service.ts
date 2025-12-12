// Service de gestion des utilisateurs pour les admins

import prisma from '../client';
import bcrypt from 'bcrypt';
import { Role } from '@prisma/client'; // Assure-toi que Role est bien importé

// --- INTERFACES ---

// Pour la création (déjà vu, mais on le garde ici pour être complet)
export interface CreateUserDTO {
    email: string;
    name: string;
    password?: string; // Optionnel car on peut créer un user sans mot de passe (ex: oauth), mais ici on force souvent
    role?: Role;
}

// Pour la mise à jour (tout est optionnel)
export interface UpdateUserDTO {
    email?: string;
    name?: string;
    password?: string;
    role?: Role;
}

// --- SERVICES ---

/**
 * Récupérer tous les utilisateurs avec pagination
 * (Souvent réservé aux admins)
 */
export const getAllUsers = async (page: number, limit: number) => {
    const skip = (page - 1) * limit;

    const users = await prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { // On sélectionne les champs pour ne PAS renvoyer le mot de passe
            id: true,
            email: true,
            name: true,
            role: true,
            createdAt: true,
            annonces: { select: { id: true, titre: true, prix: true, type: true } }
        }
    });

    const total = await prisma.user.count();

    return {
        data: users,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

/**
 * Récupérer un utilisateur par son ID
 */
export const getUserById = async (id: number) => {
    const user = await prisma.user.findUnique({
        where: { id },
        select: { // Toujours exclure le password
            id: true,
            email: true,
            name: true,
            role: true,
            createdAt: true,
            annonces: { select: { id: true, titre: true, prix: true, type: true } } // On peut inclure ses annonces
        }
    });

    if (!user) {
        throw new Error("NOT_FOUND");
    }

    return user;
};

/**
 * Récupérer un utilisateur par Email (interne, souvent pour le login)
 */
export const findByEmail = async (email: string) => {
    return prisma.user.findUnique({ where: { email } });
};

/**
 * Créer un utilisateur (Inscription)
 */
export const createUser = async (data: CreateUserDTO) => {
    const { email, password, name, role } = data;

    // Validation basique
    if (!email || !email.includes('@')) throw new Error("INVALID_EMAIL");
    if (!name) throw new Error("INVALID_NAME");
    if (!password || password.length < 6) throw new Error("INVALID_PASSWORD");

    // Vérification unicité
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new Error("EMAIL_ALREADY_EXISTS");

    // Hachage
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            email,
            name,
            password: hashedPassword,
            role: role || 'CLIENT' // Par défaut CLIENT
        }
    });

    // On retire le password du retour
    const { password: _, ...safeUser } = user;
    return safeUser;
};

/**
 * Mettre à jour un utilisateur
 */
export const updateUser = async (id: number, data: UpdateUserDTO) => {
    // 1. Vérifier l'existence
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) throw new Error("NOT_FOUND");

    // 2. Préparer les données
    const updateData: any = {};

    if (data.email) updateData.email = data.email;
    if (data.name) updateData.name = data.name;
    if (data.role) updateData.role = data.role;

    // Si on met à jour le mot de passe, il faut le hacher à nouveau
    if (data.password) {
        if (data.password.length < 6) throw new Error("INVALID_PASSWORD");
        updateData.password = await bcrypt.hash(data.password, 10);
    }

    // 3. Update
    const updatedUser = await prisma.user.update({
        where: { id },
        data: updateData
    });

    // 4. Retour sans password
    const { password: _, ...safeUser } = updatedUser;
    return safeUser;
};

/**
 * Supprimer un utilisateur
 */
export const deleteUser = async (id: number) => {
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) throw new Error("NOT_FOUND");

    return prisma.user.delete({ where: { id } });
};

export default {
    getAllUsers,
    getUserById,
    findByEmail,
    createUser,
    updateUser,
    deleteUser
};