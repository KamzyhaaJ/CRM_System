import { Router } from 'express';
import { createOpportunity, getOpportunities, getOpportunityById, updateOpportunity, deleteOpportunity, } from '../controllers/opportunityController.js';
import { protect } from '../middleware/authMiddleware.js';
const router = Router();
router.route('/')
    .post(protect, createOpportunity)
    .get(protect, getOpportunities);
router.route('/:id')
    .get(protect, getOpportunityById)
    .put(protect, updateOpportunity)
    .delete(protect, deleteOpportunity);
export default router;
//# sourceMappingURL=opportunityRoutes.js.map