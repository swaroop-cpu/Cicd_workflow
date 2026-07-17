import express from 'express';
import { getProgress, completeLesson } from '../controllers/progressController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // All routes protected

router.get('/:courseId', getProgress);
router.post('/:courseId/complete-lesson', completeLesson);

export default router;
