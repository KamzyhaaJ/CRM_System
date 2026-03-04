import { Router } from 'express';
import { createLead, getLeads, getLeadById, updateLead, deleteLead, importLeads, } from '../controllers/leadController.js';
import { protect } from '../middleware/authMiddleware.js';
import multer from 'multer';
import os from 'os';
const upload = multer({ dest: os.tmpdir() });
const router = Router();
router.route('/')
    .post(protect, createLead)
    .get(protect, getLeads);
router.post('/import', protect, upload.single('file'), importLeads);
router.route('/:id')
    .get(protect, getLeadById)
    .put(protect, updateLead)
    .delete(protect, deleteLead);
export default router;
//# sourceMappingURL=leadRoutes.js.map