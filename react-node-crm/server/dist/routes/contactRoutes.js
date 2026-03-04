import { Router } from 'express';
import { createContact, getContacts, getContactById, updateContact, deleteContact, } from '../controllers/contactController.js';
import { protect } from '../middleware/authMiddleware.js';
const router = Router();
router.route('/')
    .post(protect, createContact)
    .get(protect, getContacts);
router.route('/:id')
    .get(protect, getContactById)
    .put(protect, updateContact)
    .delete(protect, deleteContact);
export default router;
//# sourceMappingURL=contactRoutes.js.map