import { Router } from 'express';
import { getMealPlans, addMealPlan, deleteMealPlan, generateWeeklyPlan } from '../controllers/mealPlanController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, getMealPlans);
router.post('/', authenticateJWT, addMealPlan);
router.post('/generate', authenticateJWT, generateWeeklyPlan);
router.delete('/:id', authenticateJWT, deleteMealPlan);

export default router;
