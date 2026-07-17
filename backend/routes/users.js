import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  getEnrolledCourses,
  toggleWishlist,
  getWishlist,
  getCertificates,
  getNotifications,
  markNotificationRead,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // All routes protected

router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);
router.get('/enrolled-courses', getEnrolledCourses);
router.get('/wishlist', getWishlist);
router.post('/wishlist/:courseId', toggleWishlist);
router.get('/certificates', getCertificates);
router.get('/notifications', getNotifications);
router.put('/notifications/:id/read', markNotificationRead);

export default router;
