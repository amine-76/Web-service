// Logique métier : Inscription + Connexion

import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../client';
import { AuthRequest } from '../middleware/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'secret_dev_insecure';

// 1. INSCRIPTION (POST /auth/signup)
export const signup = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    // Validation basique
    if (!email || !password || !name) {
      return res.status(400).json({ error: "Tous les champs sont requis" });
    }

    // Vérifier si l'email existe déjà
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: "Email déjà utilisé" });
    }

    // Hachage du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Création de l'utilisateur (Role CLIENT par défaut)
    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: 'CLIENT' // ou 'USER' selon votre enum
      }
    });

    // On renvoie 201 Created (sans le mot de passe !)
    res.status(201).json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    });

  } catch (error) {
    console.error("Erreur Signup", error);
    res.status(500).json({ error: "Erreur serveur lors de l'inscription" });
  }
};

// 2. CONNEXION (POST /auth/login)
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "Identifiants invalides" });
    }

    // Vérifier le mot de passe
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: "Identifiants invalides" });
    }

    // Générer le Token JWT
    // Il contient : ID, Rôle, et expire dans 24h
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Renvoyer le token
    res.status(200).json({ token });

  } catch (error) {
    console.error("Erreur Login", error);
    res.status(500).json({ error: "Erreur serveur lors de la connexion" });
  }
};


// 3. PROFIL (GET /auth/me)
export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    // Grâce au middleware, on a accès à req.user.userId
    const userId = req.user?.userId;

    if (!userId) return res.status(401).json({ error: "Non authentifié" });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, role: true } // On exclut le password
    });

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Erreur récupération profil" });
  }
};