import { Router } from 'express';
import { getImpactMetrics, logCookedMeal } from '../controllers/sustainabilityController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.get('/metrics', authenticateJWT, getImpactMetrics);
router.post('/log-cook', authenticateJWT, logCookedMeal);

export default router;
