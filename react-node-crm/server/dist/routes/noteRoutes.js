import { Router } from 'express';
import { getNotes, createNote, deleteNote } from '../controllers/noteController.js';
import { protect } from '../middleware/authMiddleware.js';
const router = Router();
router.get('/:entityType/:entityId', protect, getNotes);
router.post('/', protect, createNote);
router.delete('/:id', protect, deleteNote);
export default router;
//# sourceMappingURL=noteRoutes.js.map