// src/services/authService.ts
import prisma from '../client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret_dev_insecure';

// 1. Logique d'Inscription
export const signupUser = async (data: any) => {
  const { email, password, name } = data;

  // Vérification métier : Email unique
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error("EMAIL_EXIST");
  }

  // Hachage
  const hashedPassword = await bcrypt.hash(password, 10);

  // Création
  const user = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
      role: 'CLIENT'
    }
  });

  // On retourne l'utilisateur propre (sans le password)
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role
  };
};

// 2. Logique de Connexion
export const loginUser = async (data: any) => {
  const { email, password } = data;

  const user = await prisma.user.findUnique({ where: { email } });

  // On groupe les erreurs pour ne pas donner d'indice
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new Error("INVALID_CREDENTIALS");
  }

  // Génération du Token
  const token = jwt.sign(
    { userId: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  return token;
};

export const getUserProfile = async (userId: number) => {
  return await prisma.user.findUnique({
    where: { id: userId },
    // C'est ICI que l'on fait techniquement la jointure SQL
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      annonces: {           // <--- On inclut les annonces
        include: {        // <--- Et on inclut les photos dans les annonces
          photos: true
        }
      }
    }
  });
};