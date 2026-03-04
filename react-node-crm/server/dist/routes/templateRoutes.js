import { Router } from 'express';
import { getTemplates, createTemplate, updateTemplate, deleteTemplate } from '../controllers/templateController.js';
import { protect } from '../middleware/authMiddleware.js';
const router = Router();
router.get('/', protect, getTemplates);
router.post('/', protect, createTemplate);
router.put('/:id', protect, updateTemplate);
router.delete('/:id', protect, deleteTemplate);
export default router;
//# sourceMappingURL=templateRoutes.js.map