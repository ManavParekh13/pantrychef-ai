import { Router } from 'express';
import { getPreferences, updatePreferences } from '../controllers/preferenceController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, getPreferences);
router.put('/', authenticateJWT, updatePreferences);

export default router;
