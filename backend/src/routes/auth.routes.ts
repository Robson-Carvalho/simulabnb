import { Router } from 'express';
import {
  loginController,
  meController,
  registerController
} from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { loginSchema, registerSchema } from '../schemas/auth.schema';

const router = Router();

router.post('/register', validateRequest({ body: registerSchema }), registerController);
router.post('/login', validateRequest({ body: loginSchema }), loginController);
router.get('/me', authenticate, meController);

export default router;
