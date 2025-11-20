import { Router } from 'express';
import {
    getAnnonces,
    getAnnonceById,
    createAnnonce,
    updateAnnonce,
    deleteAnnonce
} from '../controllers/annoncesController';

// Import du middleware d'authentification
// (Ajuste le chemin '../middleware/auth' si ton dossier s'appelle middlewares au pluriel)
import { authenticateToken } from '../middleware/auth';

const router = Router();

// --- ROUTES PUBLIQUES ---
router.get('/', getAnnonces);           // Liste paginée
router.get('/:id', getAnnonceById);     // Détails d'une annonce

// --- ROUTES PROTÉGÉES (Nécessitent un Token) ---
// Le middleware s'exécute AVANT le contrôleur pour vérifier l'identité

router.post('/', authenticateToken, createAnnonce);      // Création
router.put('/:id', authenticateToken, updateAnnonce);    // Modification
router.delete('/:id', authenticateToken, deleteAnnonce); // Suppression

export default router;