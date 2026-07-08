import { Router } from 'express';
import { createModule, updateModule, deleteModule } from '../controllers/moduleController';
import { authenticate, restrictTo } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validationMiddleware';
import { moduleSchema } from '../utils/validationSchemas';

const router = Router();

// All module actions require instructor or admin authorization
router.use(authenticate, restrictTo('INSTRUCTOR', 'ADMIN'));

router.post('/', validateRequest(moduleSchema), createModule);
router.put('/:id', validateRequest(moduleSchema), updateModule);
router.delete('/:id', deleteModule);

export default router;
