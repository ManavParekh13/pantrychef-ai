import { Router } from 'express';
import { getFavorites, toggleFavorite } from '../controllers/favoriteController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, getFavorites);
router.post('/toggle', authenticateJWT, toggleFavorite);

export default router;
