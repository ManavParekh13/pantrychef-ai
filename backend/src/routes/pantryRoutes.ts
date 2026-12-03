import { Router, RequestHandler } from 'express';
import { getPantry, addPantryItem, updatePantryItem, deletePantryItem, scanImage } from '../controllers/pantryController';
import multer from 'multer';
import { authenticateJWT } from '../middleware/auth';
import { MAX_IMAGE_BYTES } from '../ai/visionService';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } });

// Turns multer's errors (e.g. file too large) into clear 4xx responses.
const singleImage: RequestHandler = (req, res, next) =>
  upload.single('image')(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 4 MB or smaller.' : err.message });
    }
    if (err) return next(err);
    return next();
  });

const router = Router();

router.get('/', authenticateJWT, getPantry);
router.post('/', authenticateJWT, addPantryItem);
router.put('/:id', authenticateJWT, updatePantryItem);
router.delete('/:id', authenticateJWT, deletePantryItem);
router.post('/scan-image', authenticateJWT, singleImage, scanImage);

export default router;
