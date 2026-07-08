import { Router } from 'express';
import {
  createAssignment,
  getAssignmentById,
  submitAssignment,
  getSubmissions,
  gradeSubmission,
} from '../controllers/assignmentController';
import { authenticate, restrictTo } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validationMiddleware';
import {
  assignmentSubmissionSchema,
  gradeSubmissionSchema,
} from '../utils/validationSchemas';

const router = Router();

router.use(authenticate);

// Creation
router.post('/', restrictTo('INSTRUCTOR', 'ADMIN'), createAssignment);

// Student/Instructor view assignment
router.get('/:id', getAssignmentById);

// Submit assignment
router.post('/:id/submit', validateRequest(assignmentSubmissionSchema), submitAssignment);

// Instructor-only grading & view submissions
router.get('/:id/submissions', restrictTo('INSTRUCTOR', 'ADMIN'), getSubmissions);
router.post('/submissions/:id/grade', restrictTo('INSTRUCTOR', 'ADMIN'), validateRequest(gradeSubmissionSchema), gradeSubmission);

export default router;
