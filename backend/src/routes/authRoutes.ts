import { Router } from 'express';
import { register, login, demoLogin, getMe, logout } from '../controllers/authController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/demo-login', demoLogin);
router.get('/me', authenticateJWT, getMe);
router.post('/logout', logout);

export default router;
