import { Router } from 'express';
import { getDashboardStats, getManagerStats } from '../controllers/dashboardController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
const router = Router();
router.get('/stats', protect, getDashboardStats);
router.get('/manager', protect, admin, getManagerStats);
export default router;
//# sourceMappingURL=dashboardRoutes.js.map