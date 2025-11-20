// Ce fichier dit à Express : "Quand quelqu'un tape /annonces, utilise la fonction du contrôleur"

import { Router } from 'express';
import {getAnnonces, getAnnonceById, createAnnonce, updateAnnonce, deleteAnnonce} from '../controllers/annoncesController';
import { authenticateToken, authorize } from '../middleware/auth';


const router = Router();


// --- ROUTES PUBLIQUES ---
router.get('/', getAnnonces);           // Liste paginée
router.get('/:id', getAnnonceById);     // Détails d'une annonce

// --- ROUTES PROTÉGÉES (Nécessitent un Token) ---
// Le middleware s'exécute AVANT le contrôleur pour vérifier l'identité
router.post('/', authenticateToken, authorize(['AGENT', 'ADMIN']), createAnnonce);      // Création
router.put('/:id', authenticateToken, authorize(['AGENT', 'ADMIN']), updateAnnonce);    // Modification
router.delete('/:id', authenticateToken, authorize(['AGENT', 'ADMIN']), deleteAnnonce); // Suppression


export default router;