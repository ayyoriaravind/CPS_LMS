import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController';
import { validateRequest } from '../middleware/validationMiddleware';
import { authenticate } from '../middleware/authMiddleware';
import { registerSchema, loginSchema } from '../utils/validationSchemas';

const router = Router();

router.post('/register', validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);
router.get('/me', authenticate, getMe);

export default router;
