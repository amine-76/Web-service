import bcrypt from 'bcrypt';
import prisma from '../client';

// Types pour les arguments
interface CreateUserDTO {
    email?: string;
    password?: string;
    name?: string;
}

export const createUser = async (data: CreateUserDTO) => {
    const { email, password, name } = data;

    // --- 1. VALIDATION ---
    if (!email || !email.includes('@')) {
        throw new Error("Email invalide");
    }
    if (!password || password.length < 6) {
        throw new Error("Le mot de passe doit faire au moins 6 caractères");
    }
    if (!name) {
        throw new Error("Le nom est requis");
    }

    // --- 2. VÉRIFICATION EXISTANCE ---
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        throw new Error("Email déjà utilisé");
    }

    // --- 3. LOGIQUE (HASH) ---
    const hashedPassword = await bcrypt.hash(password, 10);

    // --- 4. CRÉATION ---
    const user = await prisma.user.create({
        data: {
            email,
            name,
            password: hashedPassword,
            role: 'CLIENT'
        }
    });

    // On retourne l'user sans le mot de passe (bonne pratique)
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
};