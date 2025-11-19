import { Router } from 'express';
import { signup, login, getMe } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);

// Cette route est protégée par le middleware !
router.get('/me', authenticateToken, getMe);

export default router;