import express from 'express';
import { 
  signup, 
  login, 
  logout, 
  me, 
  refreshToken 
} from './controllers.js';
import { 
  validateSignup, 
  validateLogin, 
  validationErrorHandler 
} from '../../middleware/validators.js';
import { authMiddleware } from '../../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/signup', validateSignup, validationErrorHandler, signup);
router.post('/login', validateLogin, validationErrorHandler, login);

// Protected routes
router.post('/logout', authMiddleware, logout);
router.get('/me', authMiddleware, me);
router.post('/refresh', authMiddleware, refreshToken);

export default router;
