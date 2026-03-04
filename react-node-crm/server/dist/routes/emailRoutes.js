import { Router } from 'express';
import { sendEmail, getSentEmails } from '../controllers/emailController.js';
import { protect } from '../middleware/authMiddleware.js';
const router = Router();
router.post('/send', protect, sendEmail);
router.get('/', protect, getSentEmails);
export default router;
//# sourceMappingURL=emailRoutes.js.map