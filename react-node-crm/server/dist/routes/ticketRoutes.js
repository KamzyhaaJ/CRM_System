import { Router } from 'express';
import { createTicket, getTickets, getTicketById, updateTicket, deleteTicket, } from '../controllers/ticketController.js';
import { protect } from '../middleware/authMiddleware.js';
const router = Router();
router.route('/')
    .post(protect, createTicket)
    .get(protect, getTickets);
router.route('/:id')
    .get(protect, getTicketById)
    .put(protect, updateTicket)
    .delete(protect, deleteTicket);
export default router;
//# sourceMappingURL=ticketRoutes.js.map