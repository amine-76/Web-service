import { Router } from 'express';
import { 
  getAnnonces, 
  getAnnonceById, 
  createAnnonce, 
  updateAnnonce, 
  deleteAnnonce 
} from '../controllers/annoncesController';

// On importe le middleware passif qu'on vient de créer
import { extractUser } from '../middleware/auth';

const router = Router();

// --- ROUTES PUBLIQUES ---
// Tout le monde peut voir les annonces, pas besoin d'extraire l'user ici 
// (sauf si tu veux afficher "Modifier" sur le front si c'est le sien, mais restons simple)
router.get('/', getAnnonces);           
router.get('/:id', getAnnonceById);     

// --- ROUTES OPÉRATIONNELLES ---
// On utilise 'extractUser' :
// 1. Il récupère le token s'il existe.
// 2. Il ne bloque JAMAIS (même si pas de token).
// 3. C'est le contrôleur qui appellera checkRights pour bloquer si besoin.

router.post('/', extractUser, createAnnonce);      
router.put('/:id', extractUser, updateAnnonce);    
router.delete('/:id', extractUser, deleteAnnonce); 

export default router;