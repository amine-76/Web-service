// src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret_dev_insecure';

export interface AuthRequest extends Request {
  user?: {
    userId: number;
    role: string;
  };
}

/**
 * Middleware "PASSIF" d'extraction.
 * Il ne bloque JAMAIS la requête. Il essaie juste de remplir req.user.
 * C'est le contrôleur (via checkRights) qui décidera de bloquer plus tard.
 */
export const extractUser = (req: AuthRequest, res: Response, next: NextFunction) => {
  // 1. Récupérer le header "Authorization: Bearer <token>"
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // Si pas de token, on ne fait rien, on passe au suivant.
  // req.user restera "undefined".
  if (!token) {
    return next();
  }

  // 2. Vérifier le token
  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      // Si le token est invalide (expiré ou faux), on l'ignore.
      // req.user reste "undefined".
      console.log("Token invalide ignoré");
    } else {
      // 3. Si c'est bon, on "colle" l'info utilisateur à la requête
      req.user = user;
    }
    
    // 4. On passe TOUJOURS au contrôleur suivant
    next();
  });
};

// NOTE : La fonction 'authorize' ci-dessous devient inutile avec ton architecture 
// car c'est checkRights qui gère les rôles maintenant. Tu peux la supprimer 
// ou la garder pour des routes très spécifiques hors CRUD annonces.