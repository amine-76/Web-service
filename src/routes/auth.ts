import { Router } from 'express';
import { signup, login, getMe } from '../controllers/authController';
import { extractUser } from '../middleware/auth';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);

// Cette route est protégée par le middleware !
router.get('/me', extractUser, getMe);

export default router;