import { Router } from 'express';
import {
  register,
  login,
  refreshToken,
  getProfile,
  updateProfile,
  logout,
} from '../controllers/authController';
import {
  authenticate,
  refreshTokenAuth,
} from '../middleware/auth';
import {
  validateRegistration,
  validateLogin,
  handleValidationErrors,
} from '../middleware/validation';

const router = Router();

router.post('/register', validateRegistration, handleValidationErrors, register);

router.post('/login', validateLogin, handleValidationErrors, login);

router.post('/refresh', refreshTokenAuth, refreshToken);

router.post('/logout', authenticate, logout);

router.get('/profile', authenticate, getProfile);

router.patch('/profile', authenticate, updateProfile);

export default router;