import prisma from '../client';

interface UserContext {
    userId: number;
    role: string;
}

interface UpdateAnnonceDTO {
    titre?: string;
    prix?: number;
    description?: string;
}

export const updateAnnonce = async (annonceId: number, data: UpdateAnnonceDTO, user: UserContext) => {
    // 1. Vérifier si l'annonce existe
    const annonce = await prisma.annonce.findUnique({ where: { id: annonceId } });

    if (!annonce) {
        throw new Error("Annonce introuvable");
    }

    // --- 2. RÈGLE MÉTIER : PROPRIÉTÉ ---
    // "Un agent ne peut modifier que ses annonces" (sauf si ADMIN)
    const isAdmin = user.role === 'ADMIN';
    const isOwner = annonce.authorId === user.userId;

    if (!isAdmin && !isOwner) {
        throw new Error("Accès interdit : Vous ne pouvez modifier que vos annonces");
    }

    // 3. Mise à jour
    return await prisma.annonce.update({
        where: { id: annonceId },
        data
    });
};