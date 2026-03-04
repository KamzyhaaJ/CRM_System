import { Router } from 'express';
import { exportLeadsCSV, getSalesReport, exportLeadsPDF } from '../controllers/reportController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/leads/csv', protect, exportLeadsCSV);
router.get('/leads/pdf', protect, exportLeadsPDF);
router.get('/sales', protect, admin, getSalesReport);

export default router;
