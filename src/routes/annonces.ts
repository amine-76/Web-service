// Ce fichier dit à Express : "Quand quelqu'un tape /annonces, utilise la fonction du contrôleur"

import { Router } from 'express';
import { getAnnonces } from '../controllers/annoncesController';

const router = Router();

// Définition de la route GET / (qui correspond à /annonces)
// getAnnonces se trouve dans annoncesController.ts
router.get('/', getAnnonces);

export default router; 