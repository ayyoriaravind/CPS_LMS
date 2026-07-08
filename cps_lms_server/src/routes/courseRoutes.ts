import { Router } from 'express';
import {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} from '../controllers/courseController';
import { authenticate, restrictTo } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validationMiddleware';
import { courseSchema } from '../utils/validationSchemas';

const router = Router();

router.get('/', getCourses);
router.get('/:id', getCourseById);

// Instructor / Admin restricted routes
router.post(
  '/',
  authenticate,
  restrictTo('INSTRUCTOR', 'ADMIN'),
  validateRequest(courseSchema),
  createCourse
);

router.put(
  '/:id',
  authenticate,
  restrictTo('INSTRUCTOR', 'ADMIN'),
  validateRequest(courseSchema),
  updateCourse
);

router.delete(
  '/:id',
  authenticate,
  restrictTo('INSTRUCTOR', 'ADMIN'),
  deleteCourse
);

export default router;
