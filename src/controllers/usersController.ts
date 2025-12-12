import { Request, Response } from 'express';
import { checkAdmin } from '../lib/permissions';
import { AuthRequest } from '../middleware/auth';
import UserService from '../services/users.service';

// 1. LISTE DES UTILISATEURS (GET /users) - ADMIN uniquement
export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    checkAdmin(req.user);

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const result = await UserService.getAllUsers(page, limit);
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return res.status(401).json({ error: "Non authentifié" });
      if (error.message === "FORBIDDEN") return res.status(403).json({ error: "Réservé aux administrateurs" });
    }
    console.error(error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// 2. DÉTAILS D'UN UTILISATEUR (GET /users/:id) - ADMIN uniquement
export const getUserById = async (req: AuthRequest, res: Response) => {
  try {
    checkAdmin(req.user);

    const id = Number(req.params.id);
    const user = await UserService.getUserById(id);

    res.status(200).json(user);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return res.status(401).json({ error: "Non authentifié" });
      if (error.message === "FORBIDDEN") return res.status(403).json({ error: "Réservé aux administrateurs" });
      if (error.message === "NOT_FOUND") return res.status(404).json({ error: "Utilisateur non trouvé" });
    }
    console.error(error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// 3. CRÉER UN UTILISATEUR (POST /users) - ADMIN uniquement
export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    checkAdmin(req.user);

    const { email, name, password, role } = req.body;
    const newUser = await UserService.createUser({ email, name, password, role });

    res.status(201).json(newUser);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return res.status(401).json({ error: "Non authentifié" });
      if (error.message === "FORBIDDEN") return res.status(403).json({ error: "Réservé aux administrateurs" });
      if (error.message === "INVALID_EMAIL") return res.status(400).json({ error: "Email invalide" });
      if (error.message === "INVALID_NAME") return res.status(400).json({ error: "Nom invalide" });
      if (error.message === "INVALID_PASSWORD") return res.status(400).json({ error: "Mot de passe invalide (min 6 caractères)" });
      if (error.message === "EMAIL_ALREADY_EXISTS") return res.status(409).json({ error: "Email déjà utilisé" });
    }
    console.error(error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// 4. MODIFIER UN UTILISATEUR (PUT /users/:id) - ADMIN uniquement
export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    checkAdmin(req.user);

    const id = Number(req.params.id);
    const { email, name, password, role } = req.body;

    const updatedUser = await UserService.updateUser(id, { email, name, password, role });

    res.status(200).json(updatedUser);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return res.status(401).json({ error: "Non authentifié" });
      if (error.message === "FORBIDDEN") return res.status(403).json({ error: "Réservé aux administrateurs" });
      if (error.message === "NOT_FOUND") return res.status(404).json({ error: "Utilisateur non trouvé" });
      if (error.message === "INVALID_PASSWORD") return res.status(400).json({ error: "Mot de passe invalide (min 6 caractères)" });
    }
    console.error(error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// 5. SUPPRIMER UN UTILISATEUR (DELETE /users/:id) - ADMIN uniquement
export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    checkAdmin(req.user);

    const id = Number(req.params.id);
    await UserService.deleteUser(id);

    res.status(204).send();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") return res.status(401).json({ error: "Non authentifié" });
      if (error.message === "FORBIDDEN") return res.status(403).json({ error: "Réservé aux administrateurs" });
      if (error.message === "NOT_FOUND") return res.status(404).json({ error: "Utilisateur non trouvé" });
    }
    console.error(error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};
