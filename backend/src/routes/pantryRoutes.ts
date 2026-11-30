import { Router } from 'express';
import { getPantry, addPantryItem, updatePantryItem, deletePantryItem, scanImage } from '../controllers/pantryController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, getPantry);
router.post('/', authenticateJWT, addPantryItem);
router.put('/:id', authenticateJWT, updatePantryItem);
router.delete('/:id', authenticateJWT, deletePantryItem);
router.post('/scan-image', authenticateJWT, scanImage);

export default router;
