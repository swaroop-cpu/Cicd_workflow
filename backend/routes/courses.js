import express from 'express';
import {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollInCourse,
  addReview,
  createModule,
  updateModule,
  deleteModule,
  createLesson,
  updateLesson,
  deleteLesson,
} from '../controllers/courseController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getCourses);
router.get('/:id', getCourse);

// Student actions
router.post('/:id/enroll', protect, enrollInCourse);
router.post('/:id/review', protect, addReview);

// Admin actions - Course Level
router.post('/', protect, authorize('admin'), createCourse);
router.put('/:id', protect, authorize('admin'), updateCourse);
router.delete('/:id', protect, authorize('admin'), deleteCourse);

// Admin actions - Curriculum Modules
router.post('/:courseId/modules', protect, authorize('admin'), createModule);
router.put('/modules/:id', protect, authorize('admin'), updateModule);
router.delete('/modules/:id', protect, authorize('admin'), deleteModule);

// Admin actions - Curriculum Lessons
router.post('/:courseId/lessons', protect, authorize('admin'), createLesson);
router.put('/lessons/:id', protect, authorize('admin'), updateLesson);
router.delete('/lessons/:id', protect, authorize('admin'), deleteLesson);

export default router;
