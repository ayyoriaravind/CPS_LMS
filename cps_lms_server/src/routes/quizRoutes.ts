import { Router } from 'express';
import { createQuiz, getQuizById, submitQuiz } from '../controllers/quizController';
import { authenticate, restrictTo } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validationMiddleware';
import { quizSubmissionSchema } from '../utils/validationSchemas';

const router = Router();

router.use(authenticate);

router.post('/', restrictTo('INSTRUCTOR', 'ADMIN'), createQuiz);
router.get('/:id', getQuizById);
router.post('/:id/submit', validateRequest(quizSubmissionSchema), submitQuiz);

export default router;
