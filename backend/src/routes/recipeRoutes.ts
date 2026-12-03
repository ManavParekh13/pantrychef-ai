import { Router } from 'express';
import { getAllRecipes, getRecipeById, generateAIRecipe } from '../controllers/recipeController';
import { authenticateJWT, optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, getAllRecipes);
router.post('/generate', authenticateJWT, generateAIRecipe);
router.get('/:id', optionalAuth, getRecipeById);

export default router;
