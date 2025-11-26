// Il ne gère plus que les requêtes HTTP et appelle le service
import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as authService from '../services/authService';

// 1. INSCRIPTION
export const signup = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    // Validation basique de la requête
    if (!email || !password || !name) {
      return res.status(400).json({ error: "Tous les champs sont requis" });
    }

    const user = await authService.signupUser(req.body);

    res.status(201).json({ message: "Utilisateur créé", user });

  } catch (error: any) {
    if (error.message === "EMAIL_EXIST") {
      return res.status(409).json({ error: "Email déjà utilisé" });
    }
    console.error("Erreur Signup", error);
    res.status(500).json({ error: "Erreur serveur lors de l'inscription" });
  }
};

// 2. CONNEXION
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email et mot de passe requis" });
    }

    const token = await authService.loginUser(req.body);

    res.status(200).json({ token });

  } catch (error: any) {
    if (error.message === "INVALID_CREDENTIALS") {
      return res.status(401).json({ error: "Identifiants invalides" });
    }
    console.error("Erreur Login", error);
    res.status(500).json({ error: "Erreur serveur lors de la connexion" });
  }
};

// 3. PROFIL
export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: "Non authentifié" });

    const user = await authService.getUserProfile(userId);

    if (!user) {
      return res.status(404).json({ error: "Utilisateur introuvable" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Erreur récupération profil" });
  }
};