import { Router } from 'express';
import {
  createLesson,
  getLessonById,
  updateLesson,
  deleteLesson,
} from '../controllers/lessonController';
import { authenticate, restrictTo } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validationMiddleware';
import { lessonSchema } from '../utils/validationSchemas';

const router = Router();

// Student / Instructor common routes (requires authentication)
router.get('/:id', authenticate, getLessonById);

// Instructor / Admin restricted routes
router.post(
  '/',
  authenticate,
  restrictTo('INSTRUCTOR', 'ADMIN'),
  validateRequest(lessonSchema),
  createLesson
);

router.put(
  '/:id',
  authenticate,
  restrictTo('INSTRUCTOR', 'ADMIN'),
  validateRequest(lessonSchema),
  updateLesson
);

router.delete(
  '/:id',
  authenticate,
  restrictTo('INSTRUCTOR', 'ADMIN'),
  deleteLesson
);

export default router;
