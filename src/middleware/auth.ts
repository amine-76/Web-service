// C'est la fonction qui va protéger nos routes privées. Elle vérifie que le token est valide avant de laisser passer la requête.

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret_dev_insecure';

// On étend l'interface Request pour pouvoir y stocker l'utilisateur
export interface AuthRequest extends Request {
  user?: {
    userId: number;
    role: string;
  };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  // 1. Récupérer le header "Authorization: Bearer <token>"
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // On garde juste le token

  if (!token) {
    return res.status(401).json({ error: "Token manquant" });
  }

  // 2. Vérifier le token
  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: "Token invalide ou expiré" });
    }

    // 3. Si c'est bon, on "colle" l'info utilisateur à la requête
    req.user = user;
    
    // 4. On passe au contrôleur suivant
    next();
  });
};


/**
 * Middleware pour restreindre l'accès à certains rôles.
 * Exemple : authorize(['ADMIN', 'AGENT'])
 */
export const authorize = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    // 1. Vérification de sécurité (au cas où authenticateToken n'a pas été mis avant)
    if (!req.user) {
      return res.status(401).json({ error: "Utilisateur non authentifié" });
    }

    // 2. Vérifier si le rôle de l'utilisateur est dans la liste autorisée
    if (!allowedRoles.includes(req.user.role)) {
      // 403 Forbidden = Je sais qui tu es, mais tu n'as pas le droit.
      return res.status(403).json({ error: "Accès interdit : Rôle insuffisant" });
    }
    // 3. C'est bon, on passe
    next();
  };
};