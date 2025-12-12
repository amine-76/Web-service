import { Router } from 'express';
import { extractUser } from '../middleware/auth';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} from '../controllers/usersController';

const router = Router();

// Toutes les routes /users nécessitent une authentification
// et sont réservées aux ADMIN (vérification dans le contrôleur)

router.get('/', extractUser, getAllUsers);         // Liste des utilisateurs
router.get('/:id', extractUser, getUserById);       // Détails d'un utilisateur
router.post('/', extractUser, createUser);          // Créer un utilisateur
router.put('/:id', extractUser, updateUser);        // Modifier un utilisateur
router.delete('/:id', extractUser, deleteUser);     // Supprimer un utilisateur

export default router;
