import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

export const bookingRoutes = Router();

bookingRoutes.use(authenticate);

bookingRoutes.get('/me', asyncHandler(bookingController.listMine));
bookingRoutes.post('/:id/cancel', asyncHandler(bookingController.cancel));
