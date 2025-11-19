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