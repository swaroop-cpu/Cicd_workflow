import express from 'express';
import { getDashboardStats, getUsers, toggleUserRole } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin')); // All routes require Admin permission

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id/role', toggleUserRole);

export default router;
