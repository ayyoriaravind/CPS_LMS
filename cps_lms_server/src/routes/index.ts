import { Router } from 'express';
import authRoutes from './authRoutes';
import courseRoutes from './courseRoutes';
import moduleRoutes from './moduleRoutes';
import lessonRoutes from './lessonRoutes';
import enrollmentRoutes from './enrollmentRoutes';
import quizRoutes from './quizRoutes';
import assignmentRoutes from './assignmentRoutes';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'CPS LMS API Server is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/courses', courseRoutes);
router.use('/modules', moduleRoutes);
router.use('/lessons', lessonRoutes);
router.use('/enrollments', enrollmentRoutes);
router.use('/quizzes', quizRoutes);
router.use('/assignments', assignmentRoutes);

export default router;
