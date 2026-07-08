import { Router } from 'express';
import {
  enrollInCourse,
  getMyEnrollments,
  updateLessonProgress,
} from '../controllers/enrollmentController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.post('/enroll', enrollInCourse);
router.get('/my-courses', getMyEnrollments);
router.post('/lessons/:lessonId/progress', updateLessonProgress);

export default router;
