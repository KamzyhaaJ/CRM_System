import { Router } from 'express';
import { authUser, registerUser, getUsers, updateUser, deleteUser } from '../controllers/authController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
const router = Router();
router.post('/login', authUser);
router.post('/register', registerUser);
router.get('/users', protect, admin, getUsers);
router.put('/users/:id', protect, admin, updateUser);
router.delete('/users/:id', protect, admin, deleteUser);
export default router;
//# sourceMappingURL=authRoutes.js.map