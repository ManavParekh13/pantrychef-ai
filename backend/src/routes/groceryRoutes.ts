import { Router } from 'express';
import { getGrocery, addGroceryItem, updateGroceryItem, deleteGroceryItem, importFromRecipe, optimizeGroceryList } from '../controllers/groceryController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, getGrocery);
router.post('/', authenticateJWT, addGroceryItem);
router.put('/:id', authenticateJWT, updateGroceryItem);
router.delete('/:id', authenticateJWT, deleteGroceryItem);
router.post('/import-from-recipe', authenticateJWT, importFromRecipe);
router.post('/optimize', authenticateJWT, optimizeGroceryList);

export default router;
