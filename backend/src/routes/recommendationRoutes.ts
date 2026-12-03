import { Router } from 'express';
import { getRecommendations } from '../controllers/recommendationController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.post('/', authenticateJWT, getRecommendations);
router.get('/', authenticateJWT, getRecommendations);

export default router;
