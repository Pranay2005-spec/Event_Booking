import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { asyncHandler } from '../middleware/asyncHandler';
import { authLimiter } from '../middleware/rateLimit';

export const authRoutes = Router();

authRoutes.post('/register', authLimiter, asyncHandler(authController.register));
authRoutes.post('/login', authLimiter, asyncHandler(authController.login));
