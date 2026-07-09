import { Router } from 'express';
import {
  enrollInCourse,
  getMyEnrollments,
  updateLessonProgress,
} from '../controllers/enrollmentController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// Primary routes (match client API)
router.post('/', enrollInCourse);
router.get('/my', getMyEnrollments);
router.patch('/progress/:lessonId', updateLessonProgress);

// Legacy aliases
router.post('/enroll', enrollInCourse);
router.get('/my-courses', getMyEnrollments);
router.post('/lessons/:lessonId/progress', updateLessonProgress);

export default router;
