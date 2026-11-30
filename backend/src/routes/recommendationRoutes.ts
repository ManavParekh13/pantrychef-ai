import { Router } from 'express';
import { getRecommendations } from '../controllers/recommendationController';
import { authenticateJWT, optionalAuth } from '../middleware/auth';

const router = Router();

router.post('/', optionalAuth, getRecommendations);
router.get('/', optionalAuth, getRecommendations);

export default router;
